package main

import (
	"encoding/json"
	"testing"
)

const y2CatFixture = `{"code":0,"msg":"success","data":[
 {"course_id":"1001","title":"大学物理AⅡ","teacher":"朱星宝","term":"2026-2027 第一学期","course_code":"100180121","sub_count":40},
 {"course_id":"1002","title":"大学物理实验","teacher":"张三","term":"2026-2027 第一学期","course_code":"100180122"},
 {"course_id":"1003","title":"数值分析","teacher":"孙新","term":"2025-2026 第二学期","course_code":"100200001","sub_count":16}
]}`

func y2CatFixtureParse(t *testing.T) *y2Catalog {
	t.Helper()
	var body any
	if err := json.Unmarshal([]byte(y2CatFixture), &body); err != nil {
		t.Fatal(err)
	}
	items := y2CatItems(body)
	if len(items) != 3 {
		t.Fatalf("解析出 %d 条，期望 3 条", len(items))
	}
	cat := &y2Catalog{Ver: 1}
	for _, it := range items {
		r := y2CatFromItem(jobj(it))
		if r == nil {
			t.Fatal("y2CatFromItem 返回 nil")
		}
		cat.Rows = append(cat.Rows, *r)
	}
	return cat
}

func TestY2CatalogParse(t *testing.T) {
	cat := y2CatFixtureParse(t)
	first := cat.Rows[0]
	if first.ID != "1001" || first.Title != "大学物理AⅡ" || first.Teacher != "朱星宝" {
		t.Errorf("第一条解析错了: %+v", first)
	}
	if cat.Rows[1].Subs != 0 {
		t.Errorf("没给节次数的应该是 0，实际 %d", cat.Rows[1].Subs)
	}
}

func TestY2CatalogSearchContains(t *testing.T) {
	cat := y2CatFixtureParse(t)
	hits, matched := y2CatalogSearch(cat, "大学物理", 10)
	if len(hits) != 2 || matched != 2 {
		t.Fatalf("搜「大学物理」应该命中 2 门，实际 %d（total %d）：%+v", len(hits), matched, hits)
	}
	// AⅡ 应该排在「大学物理实验」前面（课名更短、更接近检索词）
	if hits[0].ID != "1001" {
		t.Errorf("排序不对，第一条是 %s（%s）", hits[0].ID, hits[0].Title)
	}
}

func TestY2CatalogSearchRomanAndTeacher(t *testing.T) {
	cat := y2CatFixtureParse(t)
	// 用户打 AII 也要能搜到 AⅡ
	if hits, _ := y2CatalogSearch(cat, "大学物理AII", 10); len(hits) != 1 || hits[0].ID != "1001" {
		t.Errorf("搜「大学物理AII」应该命中 1001，实际 %+v", hits)
	}
	if hits, _ := y2CatalogSearch(cat, "大学物理A2", 10); len(hits) != 1 || hits[0].ID != "1001" {
		t.Errorf("搜「大学物理A2」应该命中 1001，实际 %+v", hits)
	}
	if hits, _ := y2CatalogSearch(cat, "朱星宝", 10); len(hits) != 1 || hits[0].ID != "1001" {
		t.Errorf("按老师搜应该命中 1001，实际 %+v", hits)
	}
	if hits, _ := y2CatalogSearch(cat, "孙新 数值分析", 10); len(hits) != 1 || hits[0].ID != "1003" {
		t.Errorf("老师+课名应该命中 1003，实际 %+v", hits)
	}
	if hits, _ := y2CatalogSearch(cat, "量子力学", 10); len(hits) != 0 {
		t.Errorf("不存在的课不该命中，实际 %+v", hits)
	}
}

// 同一位老师同一学期带两个教学班，两个都要出现（去重会吃掉一个）
func TestY2CatalogSearchKeepsSameTeacherSections(t *testing.T) {
	cat := &y2Catalog{Ver: 1, Rows: []y2CatRow{
		{ID: "2001", Title: "数值分析", Teacher: "孙新", Code: "20262027110008602202"},
		{ID: "2002", Title: "数值分析", Teacher: "孙新", Code: "20262027110008602203"},
		{ID: "2003", Title: "数值分析", Teacher: "王一拙", Code: "20262027110008602201"},
	}}
	hits, matched := y2CatalogSearch(cat, "数值分析", 10)
	if len(hits) != 3 || matched != 3 {
		t.Fatalf("三个教学班都要出现，实际 %d（total %d）", len(hits), matched)
	}
	// 老师的两个班应该挨在一起
	if hits[0].Teacher != "孙新" || hits[1].Teacher != "孙新" {
		t.Errorf("同一位老师的教学班没排在一起：%+v", hits)
	}
}

// limit 小于命中数时：返回 limit 条，但 total 仍是全部命中数
func TestY2CatalogSearchMatchedTotal(t *testing.T) {
	cat := &y2Catalog{Ver: 1}
	for i := 0; i < 30; i++ {
		cat.Rows = append(cat.Rows, y2CatRow{ID: "30" + string(rune('A'+i)), Title: "大学物理AⅡ", Teacher: "老师" + string(rune('A'+i))})
	}
	hits, matched := y2CatalogSearch(cat, "大学物理", 10)
	if len(hits) != 10 {
		t.Errorf("limit=10 应该只返回 10 条，实际 %d", len(hits))
	}
	if matched != 30 {
		t.Errorf("total 应该是 30，实际 %d", matched)
	}
}

func TestY2CatalogSearchScoreAndTimeRecency(t *testing.T) {
	cat := &y2Catalog{Ver: 1, Rows: []y2CatRow{
		{ID: "old-exact", Title: "数值分析", Teacher: "孙新", Term: "2024-2025 第一学期"},
		{ID: "new-partial", Title: "工程数值分析及应用", Teacher: "孙新", Term: "2026-2027 第二学期"},
		{ID: "mid-exact", Title: "数值分析", Teacher: "孙新", Term: "2025-2026 第二学期"},
		{ID: "new-exact", Title: "数值分析", Teacher: "孙新", Term: "2026-2027 第一学期"},
		{ID: "newest-exact", Title: "数值分析", Teacher: "孙新", Term: "2026-2027 第二学期"},
	}}
	hits, matched := y2CatalogSearch(cat, "数值分析 孙新", 10)
	if matched != 5 || len(hits) != 5 {
		t.Fatalf("expected 5 hits, got matched=%d len=%d", matched, len(hits))
	}
	want := []string{"newest-exact", "new-exact", "mid-exact", "old-exact", "new-partial"}
	for i, w := range want {
		if hits[i].ID != w {
			t.Errorf("pos %d: want %s, got %s (%s / %s)", i, w, hits[i].ID, hits[i].Title, hits[i].Term)
		}
	}

	scoped, sMatched := y2CatalogSearchScoped(cat, "数值分析 孙新", "2025-2026 第二学期", 10)
	if sMatched != 1 || len(scoped) != 1 || scoped[0].ID != "mid-exact" {
		t.Fatalf("scoped term search failed: %+v", scoped)
	}
}

func TestY2CatalogInferAndFilterYearAndTerm(t *testing.T) {
	cat := &y2Catalog{Ver: 1, Rows: []y2CatRow{
		{ID: "c26a", Title: "张量分析", Teacher: "李四", Code: "20262027110003130402"},
		{ID: "c26b", Title: "俄语", Teacher: "王五", Code: "01S0120262027170009000301"},
		{ID: "c25b", Title: "张量分析", Teacher: "李四", Code: "20252026210003130402"},
		{ID: "c25a", Title: "张量分析", Teacher: "赵六", Code: "20251-02-0200121-1782873797480"},
		{ID: "c24a", Title: "张量分析", Teacher: "李四", Code: "20242025110003130402"},
	}}

	// 空 Term 通过课号自动推断出学期名
	rowCourse := y2CatRowCourse(cat.Rows[0])
	if got := jstr(rowCourse["termName"]); got != "2026-2027 第一学期" {
		t.Fatalf("y2CatRowCourse termName = %q, want 2026-2027 第一学期", got)
	}

	// 按整学年过滤（2025-2026 应包含 202520262 和 20251-02-...）
	hitsYear, mYear := y2CatalogSearchScoped(cat, "张量分析", "2025-2026", 10)
	if mYear != 2 || len(hitsYear) != 2 || hitsYear[0].ID != "c25b" || hitsYear[1].ID != "c25a" {
		t.Fatalf("2025-2026 academic year filter = %+v (matched=%d)", hitsYear, mYear)
	}

	// 按具体学期过滤
	hitsSem, mSem := y2CatalogSearchScoped(cat, "张量分析", "2025-2026 第二学期", 10)
	if mSem != 1 || len(hitsSem) != 1 || hitsSem[0].ID != "c25b" {
		t.Fatalf("2025-2026 sem 2 filter = %+v", hitsSem)
	}

	// 含前缀课号（01S01202620271...）也能匹配 2026-2027 第一学期
	hits26, m26 := y2CatalogSearchScoped(cat, "", "2026-2027 第一学期", 10)
	if m26 != 2 || len(hits26) != 2 {
		t.Fatalf("2026-2027 sem 1 empty-q filter = %+v (matched=%d)", hits26, m26)
	}
}

func TestMatchCourseTimeFilter(t *testing.T) {
	if !matchCourseTimeFilter("old:2025-2026", "2025-2026 第一学期", "", "数值分析") {
		t.Fatalf("old: prefix academic year should match semester 1")
	}
	if matchCourseTimeFilter("2025-2026 第二学期", "2025-2026 第一学期", "", "数值分析") {
		t.Fatalf("semester 2 filter must reject semester 1")
	}
	if !matchCourseTimeFilter("2025", "2024-2025 第二学期", "", "数值分析") {
		t.Fatalf("calendar year 2025 should match 2024-2025 spring term")
	}
	if matchCourseTimeFilter("2025", "2023-2024 第二学期", "", "数值分析") {
		t.Fatalf("calendar year 2025 must reject 2023-2024")
	}
}
