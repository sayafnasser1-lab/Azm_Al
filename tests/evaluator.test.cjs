const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../Extentions/evaluator.js');

test('task type detection identifies programming and mathematics', () => {
  assert.equal(E.taskTypeOf({ task: 'تعلم Flutter وكتابة كود Python' }), 'programming');
  assert.equal(E.taskTypeOf({ task: 'حل مسائل الجبر والتفاضل' }), 'mathematics');
});

test('task type detection supports Quran memorization and writing', () => {
  assert.equal(E.taskTypeOf({ task: 'حفظ القرآن ومراجعة التجويد' }), 'memorization');
  assert.equal(E.taskTypeOf({ task: 'Write a research report' }), 'writing');
});

test('explicit task type wins and motivation follows session language', () => {
  assert.equal(E.taskTypeOf({ taskType: 'science', task: 'learn Python' }), 'science');
  assert.match(E.taskMotivation({ taskType: 'programming', lang: 'en' }, 0), /problem|engineer/i);
  assert.match(E.taskMotivation({ taskType: 'programming', lang: 'ar' }, 0), /مشكلة|تحلها/);
});

test('credential-bearing web URLs are blocked instead of treated as non-web', () => {
  const result = E.evaluateLinkAgainstSession('https://trusted.example@evil.test/path', { goal: 'study', task: 'read' });
  assert.equal(result.verdict, 'block');
  assert.equal(result.reasonCode, 'invalid_web_url');
});
