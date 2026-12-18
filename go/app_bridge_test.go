package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestNormalizeAppReturnPath(t *testing.T) {
	cases := []struct {
		raw, fallback, want string
	}{
		{"", "/", "/"},
		{"", "/y2", "/y2"},
		{"/y2?course=12345", "/", "/y2?course=12345"},
		{"http://127.0.0.1:8788/y2?q=math", "/", "/y2?q=math"},
		{"https://evil.example/phish", "/y2", "/y2"},
		{"//evil.example/phish", "/", "/"},
		{"/_app/auth?code=abc", "/", "/"},
	}
	for _, tc := range cases {
		if got := normalizeAppReturnPath(tc.raw, tc.fallback); got != tc.want {
			t.Fatalf("normalizeAppReturnPath(%q, %q) = %q, want %q", tc.raw, tc.fallback, got, tc.want)
		}
	}
}

func TestAppAuthTicketLifecycle(t *testing.T) {
	code := issueAppAuthTicket("y2", "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig", "/y2?course=99")
	if code == "" {
		t.Fatal("expected non-empty ticket code")
	}

	req := httptest.NewRequest(http.MethodGet, "/_app/auth?code="+code, nil)
	req.RemoteAddr = "127.0.0.1:54321"
	rec := httptest.NewRecorder()
	handleAppAuth(rec, req)

	if rec.Code != http.StatusFound {
		t.Fatalf("status = %d, want 302", rec.Code)
	}
	if loc := rec.Header().Get("Location"); loc != "/y2?course=99" {
		t.Fatalf("Location = %q, want /y2?course=99", loc)
	}
	cookies := strings.Join(rec.Header().Values("Set-Cookie"), "; ")
	if !strings.Contains(cookies, y2Cookie+"=") {
		t.Fatalf("expected %s cookie, got %q", y2Cookie, cookies)
	}

	// 单次消费后立即失效，避免重放
	req2 := httptest.NewRequest(http.MethodGet, "/_app/auth?code="+code, nil)
	req2.RemoteAddr = "127.0.0.1:54321"
	rec2 := httptest.NewRecorder()
	handleAppAuth(rec2, req2)
	if rec2.Code != http.StatusFound || rec2.Header().Get("Location") != "/" {
		t.Fatalf("reused code status=%d Location=%q, want 302 fallback /", rec2.Code, rec2.Header().Get("Location"))
	}
}

func TestAppFocusHookAndRemoteGuard(t *testing.T) {
	setDesktopFocusHook(nil)
	noHookReq := httptest.NewRequest(http.MethodGet, "/_app/focus", nil)
	noHookReq.RemoteAddr = "127.0.0.1:50000"
	noHookRec := httptest.NewRecorder()
	handleAppFocus(noHookRec, noHookReq)
	if noHookRec.Code != http.StatusNotFound {
		t.Fatalf("no-hook status = %d, want 404", noHookRec.Code)
	}

	called := 0
	setDesktopFocusHook(func() { called++ })
	defer setDesktopFocusHook(nil)

	remoteReq := httptest.NewRequest(http.MethodGet, "/_app/focus", nil)
	remoteReq.RemoteAddr = "192.168.1.25:4444"
	remoteRec := httptest.NewRecorder()
	handleAppFocus(remoteRec, remoteReq)
	if remoteRec.Code != http.StatusForbidden {
		t.Fatalf("non-loopback status = %d, want 403", remoteRec.Code)
	}
	if called != 0 {
		t.Fatalf("focus hook called on remote request: %d", called)
	}

	localReq := httptest.NewRequest(http.MethodGet, "/_app/focus", nil)
	localReq.RemoteAddr = "127.0.0.1:50000"
	localRec := httptest.NewRecorder()
	handleAppFocus(localRec, localReq)
	if localRec.Code != http.StatusOK || called != 1 {
		t.Fatalf("local status=%d called=%d, want 200 and 1", localRec.Code, called)
	}
}

func TestVerifyOldSkipsY2JWT(t *testing.T) {
	jwt := "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE5OTk5OTk5OTl9.sig"
	if !isJWTLike(jwt) {
		t.Fatalf("expected isJWTLike(%q) = true", jwt)
	}
	if isJWTLike("0123456789abcdef0123456789abcdef") {
		t.Fatalf("expected hex token not to be detected as JWT")
	}
	if tok, ok := verifyAppCandidate("old", jwt, "_token="+jwt); ok || tok != "" {
		t.Fatalf("old candidate check must ignore y2 JWT, got ok=%v tok=%q", ok, tok)
	}
}

func TestServerClockOffsetAndSignerSign(t *testing.T) {
	defer serverClockOffsetSec.Store(0)

	// 1. 正常 5 秒内抖动不写入偏移
	hdrSmall := http.Header{}
	hdrSmall.Set("Date", time.Now().UTC().Add(5*time.Second).Format(http.TimeFormat))
	updateServerClockOffset(hdrSmall)
	if got := serverClockOffsetSec.Load(); got != 0 {
		t.Fatalf("small jitter offset = %d, want 0", got)
	}

	// 2. 明显时钟偏差（+600s）应自动记录并反映在 serverUnixNow 和 signerSign 中
	hdrSkew := http.Header{}
	hdrSkew.Set("Date", time.Now().UTC().Add(600*time.Second).Format(http.TimeFormat))
	updateServerClockOffset(hdrSkew)
	if got := serverClockOffsetSec.Load(); got < 595 || got > 605 {
		t.Fatalf("skew offset = %d, want ~600", got)
	}
	if delta := serverUnixNow() - time.Now().Unix(); delta < 595 || delta > 605 {
		t.Fatalf("serverUnixNow delta = %d, want ~600", delta)
	}

	signed := signerSign("https://cvideo.yanhekt.cn/a/b/c.m3u8", "tok123")
	if !strings.Contains(signed, "?Xvideo_Token=tok123") {
		t.Fatalf("expected ?Xvideo_Token=tok123 in %q", signed)
	}
	// 确认带偏移的时间戳已写入 URL
	tsWant := fmt.Sprintf("Xclient_Timestamp=%d", time.Now().Unix()+serverClockOffsetSec.Load())
	if !strings.Contains(signed, tsWant[:len(tsWant)-1]) {
		t.Fatalf("expected calibrated timestamp near %s in %q", tsWant, signed)
	}

	// 3. 已有 query 的 URL 用 & 拼接而非 ?
	signedQ := signerSign("https://cvideo.yanhekt.cn/a/b/c.m3u8?foo=1", "tok123")
	if strings.Count(signedQ, "?") != 1 || !strings.Contains(signedQ, "&Xvideo_Token=tok123") {
		t.Fatalf("expected & separator for existing query, got %q", signedQ)
	}

	// 4. invalidateVideoToken 正常清缓存
	vtMu.Lock()
	vtCache["utok"] = vtEntry{vidToken: "v1", expiredAt: float64(time.Now().Unix() + 3600)}
	vtMu.Unlock()
	invalidateVideoToken("utok")
	vtMu.Lock()
	_, still := vtCache["utok"]
	vtMu.Unlock()
	if still {
		t.Fatalf("expected vtCache entry to be deleted")
	}
}
