/* Khoi tao ngan hang cau hoi + cac ham dem. Nap TRUOC file mon. */
(function (g) {
  "use strict";
  g.CK = g.CK || {};
  g.CK.QUIZ = g.CK.QUIZ || {};
  g.CK.PART_QUIZ = g.CK.PART_QUIZ || {};

  g.CK.partQuiz = function (slug, partId) {
    var m = g.CK.PART_QUIZ[slug];
    return (m && m[partId]) || [];
  };

  g.CK.quizCount = function (slug) {
    var s = g.CK.subjectBySlug ? g.CK.subjectBySlug(slug) : null;
    var parts = s && g.CK.partsOf ? g.CK.partsOf(s) : [];
    if (parts.length) {
      var pc = g.CK.PART_COUNTS && g.CK.PART_COUNTS[slug];
      var n = 0;
      parts.forEach(function (p) {
        var a = g.CK.partQuiz(slug, p.id);
        n += a.length || (pc && pc[p.id]) || 0;
      });
      return n;
    }
    var q = g.CK.QUIZ[slug];
    if (q) return q.length;
    if (g.CK.QUIZ_COUNTS && g.CK.QUIZ_COUNTS[slug] != null) return g.CK.QUIZ_COUNTS[slug];
    return 0;
  };

  g.CK.partCount = function (slug, partId) {
    var a = g.CK.partQuiz(slug, partId);
    if (a.length) return a.length;
    var pc = g.CK.PART_COUNTS && g.CK.PART_COUNTS[slug];
    return (pc && pc[partId]) || 0;
  };
})(window);
