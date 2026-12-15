import { QuizCard } from "../components/QuizCard";

export function QuizPage({
  questions,
  index,
  score,
  answered,
  complete,
  difficulty,
  difficulties,
  wrongAnswers,
  onAnswer,
  onNext,
  onRestart,
  onRepeatWrong,
  onSelectDifficulty,
}) {
  if (complete) {
    const percentage = Math.round((score / questions.length) * 100);
    const message =
      percentage >= 80
        ? "Stark gemacht! Du kennst dich schon richtig gut aus."
        : percentage >= 50
          ? "Guter Anfang! Ein paar Bauteile kannst du noch genauer kennenlernen."
          : "Weiter üben lohnt sich: Entdecke die Theorie und versuche es erneut.";

    return (
      <section className="content-section quiz-section">
        <div className="quiz-result">
          <p className="eyebrow">03 · AUSWERTUNG</p>
          <div className="result-score">
            <strong>{score}</strong>
            <span>/ {questions.length} Punkte</span>
          </div>
          <h2>
            Dein Ergebnis
            <br />
            <em>{percentage}% richtig.</em>
          </h2>
          <p>{message}</p>
          <section className="quiz-mistakes" aria-labelledby="mistakes-heading">
            <h3 id="mistakes-heading">Deine Fehler im Überblick</h3>
            {wrongAnswers.length === 0 ? (
              <p className="no-mistakes">Du hast alle Fragen richtig beantwortet.</p>
            ) : (
              <ol>
                {wrongAnswers.map(({ question, selectedOption }) => (
                  <li className="quiz-mistake" key={question.id}>
                    <strong>{question.question}</strong>
                    <p>
                      Deine Antwort:{" "}
                      <span className="mistake-answer">
                        {question.options[selectedOption]}
                      </span>
                    </p>
                    <p>
                      Richtige Antwort:{" "}
                      <span className="correct-answer">
                        {question.options[question.answer]}
                      </span>
                    </p>
                    <p>{question.explanation}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <div className="quiz-result-actions">
            {wrongAnswers.length > 0 && (
              <button className="next-button" onClick={onRepeatWrong}>
                Falsche Fragen wiederholen <span>→</span>
              </button>
            )}
            <button className="text-button" onClick={onRestart}>
              {wrongAnswers.length > 0 ? "Quiz neu starten" : "Nochmal spielen"}{" "}
              <span>↻</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="content-section quiz-section">
      <div className="quiz-top">
        <div>
          <p className="eyebrow">03 · WISSENSCHECK</p>
          <h2>
            Wie gut kennst
            <br />
            <em>du dich aus?</em>
          </h2>
        </div>
        <div className="score-box">
          <span>PUNKTE</span>
          <strong>
            {score} / {questions.length}
          </strong>
        </div>
      </div>
      <div className="quiz-difficulty-picker" aria-label="Schwierigkeitsgrad">
        <span>Schwierigkeitsgrad</span>
        <div>
          {difficulties.map((item) => (
            <button
              type="button"
              key={item}
              className={`quiz-difficulty-button ${difficulty === item ? "active" : ""}`}
              onClick={() => onSelectDifficulty(item)}
              aria-pressed={difficulty === item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <QuizCard
        question={questions[index]}
        index={index}
        total={questions.length}
        answered={answered}
        onAnswer={onAnswer}
        onNext={onNext}
      />
    </section>
  );
}
