import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { updateCurrentUser } from "../../User/Redux/userSlice"; 
import { useLazyGetUserQuery } from "../../User/Redux/api";

import {
  startNewQuiz,
  setNextQuestion,
  setFeedback,
  setQuizResult,
  resetQuiz,
} from "../Redux/QuizSlice";

import {
  useStartSessionMutation,
  useEndSessionMutation,
  useLazyGetNextQuestionQuery,
  useSubmitAnswerMutation,
  useLoseHeartMutation,
} from "../Redux/api";

//components
import QuizProgress from "./QuizProgress";
import AnswerFeedback from "./AnswerFeedback";
import QuizResult from "./QuizResult";
import GameOverDialog from "./GameOverDialog";
import QuestionCard from "./QuestionCard";
import OutOfHearts from "./OutOfHearts";

import "../styles/quizStyles.css";

const MAX_QUESTIONS = 10;

export default function QuizPage({ onClose }) {
  const dispatch = useDispatch();
  const { skillId: paramSkillId } = useParams();

  const { currentUser } = useSelector((state) => state.user);
  const {
    phase,
    sessionId,
    question,
    questionCount,
    correctCount,
    feedback,
    sessionResult,
  } = useSelector((state) => state.quiz);

  const [answer, setAnswer] = useState(null);
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);
  const [error, setError] = useState("");
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [attempt, setAttempt] = useState(1);

  const [startSession] = useStartSessionMutation();
  const [endSession] = useEndSessionMutation();
  const [fetchNext] = useLazyGetNextQuestionQuery();
  const [submitAnswer, { isLoading: submitting }] = useSubmitAnswerMutation();
  const [loseHeart] = useLoseHeartMutation();
  const [getUser] = useLazyGetUserQuery();

  const startedAttempt = useRef(0);
  const sessionIdRef = useRef(sessionId);
  // The parent passes a new onClose on every render, so it is kept in a ref
  // to stop it from restarting the quiz in the middle.
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    sessionIdRef.current = sessionId;
    onCloseRef.current = onClose;
  }, [sessionId, onClose]);

  const inProgress = phase === "question" || phase === "feedback";

  useEffect(() => {
    if (!inProgress) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [inProgress]);

  const finishSession = useCallback(
    async (sid) => {
      setIsGameOverOpen(false);
      try {
        const result = await endSession(sid || sessionIdRef.current).unwrap();
        const updatedUser = await getUser(currentUser.userId).unwrap();
        dispatch(updateCurrentUser(updatedUser));
        dispatch(setQuizResult(result));
      } catch (err) {
        console.error("Failed to finish session", err);
        onCloseRef.current();
      }
    },
    [endSession, dispatch, currentUser.userId, getUser],
  );

  const loadNextQuestion = useCallback(
    async (sid) => {
      setLoadingNext(true);
      try {
        const q = await fetchNext({
          sessionId: sid,
          skillId: Number(paramSkillId),
        }).unwrap();
        setAnswer(null);
        dispatch(setNextQuestion(q));
      } catch (err) {
        // 404 means there are no more questions in this skill.
        if (err?.status === 404) await finishSession(sid);
        else {
          console.error("Failed to load next question", err);
          setError("We couldn't load the next question. Check your connection and try again.");
        }
      } finally {
        setLoadingNext(false);
      }
    },
    [paramSkillId, fetchNext, finishSession, dispatch],
  );

  useEffect(() => {
    if (startedAttempt.current === attempt) return;
    startedAttempt.current = attempt;

    const init = async () => {
      try {
        const sid = await startSession().unwrap();
        dispatch(startNewQuiz(sid));
        // Hearts refill on the server, so the number shown may be out of date.
        getUser(currentUser.userId)
          .unwrap()
          .then((user) => dispatch(updateCurrentUser(user)))
          .catch(() => {});
        await loadNextQuestion(sid);
      } catch (err) {
        if (err?.status === 403) {
          dispatch(updateCurrentUser({ hearts: 0 }));
          setOutOfHearts(true);
          return;
        }
        console.error("Failed to start session", err);
        setError("We couldn't start the quiz. Make sure the server is running and try again.");
      }
    };

    init();
  }, [attempt, startSession, loadNextQuestion, dispatch, getUser, currentUser.userId]);

  useEffect(() => () => { dispatch(resetQuiz()); }, [dispatch]);

  const restart = () => {
    setError("");
    setOutOfHearts(false);
    setAnswer(null);
    dispatch(resetQuiz());
    setAttempt((n) => n + 1);
  };

  const handleAttemptClose = () => {
    if (!inProgress || window.confirm("Are you sure you want to leave? All your progress in this quiz will be lost.")) {
      onClose();
    }
  };

  const handleSubmit = async () => {
    if (!answer || submitting) return;
    setError("");

    const dto = {
      answerRecordId: question.answerRecordId,
      userId: currentUser.userId,
      questionId: question.questionId,
      sessionId,
      userAnswerText: answer.text,
      selectedOptionId: answer.optionId ?? 0,
      selectedOptionIds: answer.optionIds,
    };

    try {
      const review = await submitAnswer({ answerDto: dto }).unwrap();
      dispatch(setFeedback(review));
      if (!review.isCorrect) {
        const result = await loseHeart().unwrap();
        dispatch(updateCurrentUser({ hearts: result.currentHearts }));
        if (!result.hasHearts) setIsGameOverOpen(true);
      }
    } catch (err) {
      console.error("Error submitting answer:", err);
      setError("Your answer wasn't sent. Please try again.");
    }
  };

  const isLast = questionCount >= MAX_QUESTIONS;
  const handleNext = () => {
    if (loadingNext) return;
    setError("");
    if (isLast) finishSession();
    else loadNextQuestion(sessionId);
  };

  // Enter checks the answer / moves on. Focused buttons already handle it themselves.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Enter" || e.repeat || isGameOverOpen) return;
      if (e.target.closest?.("button, a")) return;
      if (phase === "question") handleSubmit();
      else if (phase === "feedback") handleNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (outOfHearts) return <OutOfHearts onHome={onClose} />;

  if (phase === "result") {
    return (
      <QuizResult
        result={sessionResult}
        correctCount={correctCount}
        totalQuestions={questionCount}
        onHome={onClose}
        onPlayAgain={restart}
      />
    );
  }

  const showQuestion = inProgress && question;
  const feedbackShown = phase === "feedback" ? feedback : null;

  return (
    <div className="qz-page">
      <QuizProgress
        current={questionCount}
        answered={phase === "feedback" ? questionCount : Math.max(questionCount - 1, 0)}
        total={MAX_QUESTIONS}
        hearts={currentUser?.hearts ?? 0}
        onClose={handleAttemptClose}
      />

      <div className="qz-body">
        {error && (
          <div className="qz-error" role="alert">
            <span>{error}</span>
            {!showQuestion && <button type="button" className="qz-link" onClick={restart}>Try again</button>}
          </div>
        )}

        {showQuestion ? (
          <QuestionCard
            key={question.answerRecordId ?? question.questionId}
            question={question}
            answer={answer}
            onAnswer={setAnswer}
            feedback={feedbackShown}
          />
        ) : (
          !error && <div className="loading-spinner" aria-label="Loading" />
        )}
      </div>

      {showQuestion && (
        <AnswerFeedback
          feedback={feedbackShown}
          canSubmit={Boolean(answer)}
          busy={submitting || loadingNext}
          isLast={isLast}
          onSubmit={handleSubmit}
          onNext={handleNext}
        />
      )}

      <GameOverDialog open={isGameOverOpen} onConfirm={() => finishSession()} />
    </div>
  );
}
