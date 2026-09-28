# MCQ Interview Scoring

AI MockHR now includes MCQs as part of the same interview assessment.

## Interview structure

- 4 multiple-choice questions
- 6 AI-evaluated interview questions
- 10 questions total

## Final score

Every question contributes equally to the interview result. With the current 4 MCQs + 6 AI questions configuration:

```text
Final score = ((AI score × 6) + (MCQ score × 4)) / 10
```

The resulting value is the interview's overall score and is stored as the interview score in history.

## Security

MCQ answer keys remain server-side in `api/_mcqBank.js`. The client receives question IDs, text, and options, while the correct option is evaluated by the server during interview evaluation.

## MCQ categories

The MCQ set is selected from the interview configuration, including job role and interview type. MCQ results are stored with the completed evaluation rather than being treated as a separate interview attempt.
