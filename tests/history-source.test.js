import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function serviceWithDatabase(rows) {
    const source = readFileSync(new URL('../src/interviewService.js', import.meta.url), 'utf8');
    const supabase = { from(table) {
        assert.equal(table, 'interviews');
        return {
            insert(value) { rows.push({ id: 'qa-history', ...JSON.parse(JSON.stringify(value)) }); return this; },
            select() { return this; },
            eq() { return this; },
            async order() { return { data: rows }; },
            async single() { return { data: rows.at(-1) }; },
        };
    } };
    return new Function('supabase', source.replace('import { supabase } from "./supabase";', '').replaceAll('export async function', 'async function') + '\nreturn { saveInterview, getInterviewHistory };')(supabase);
}

test('saved local assessment keeps provenance, warning, experience and feedback after database reload', async () => {
    const rows = [];
    const service = serviceWithDatabase(rows);
    const warning = 'AI unavailable; local transcript assessment used.';
    await service.saveInterview({ userId: 'qa-owner', config: { experience: 'Fresher' }, answers: [{ answer: 'QA' }], evaluation: {
        overallScore: 60, analysisMode: 'local-fallback', analysisWarning: warning,
        evaluatedAnswers: [{ question: 'QA?', answer: 'QA', feedback: 'Add detail.' }],
    } });
    const [loaded] = await service.getInterviewHistory('qa-owner');
    assert.equal(loaded.analysisMode, 'local-fallback');
    assert.equal(loaded.analysisWarning, warning);
    assert.equal(loaded.experience, 'Fresher');
    assert.equal(loaded.evaluatedAnswers[0].feedback, 'Add detail.');
});

test('legacy records without provenance are not falsely identified as AI assessments', async () => {
    const service = serviceWithDatabase([{ id: 'legacy', evaluated_answers: [] }]);
    const [loaded] = await service.getInterviewHistory('qa-owner');
    assert.equal(loaded.analysisMode, 'unknown');
    assert.equal(loaded.analysisWarning, '');
});
