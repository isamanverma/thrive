"use client";

import { logger } from "@/lib/logger";
import { AnimatePresence, motion } from "motion/react";
import { clearPendingUserData, storePendingUserData } from "@/lib/user-sync";
import { useCallback, useEffect, useRef, useState } from "react";

import { SignOutButton } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import { Check } from "lucide-react";
import {
  ACTIVITY_LEVELS,
  DIET_PREFERENCES,
  FITNESS_GOALS,
  SEX_OPTIONS,
} from "@/lib/profileOptions";
import { cn } from "@/lib/utils";

type QuestionType = "number" | "single-choice" | "multi-choice";

interface Question {
  id: number;
  question: string;
  subtext?: string;
  name: keyof FormDataState;
  type: QuestionType;
  options?: string[];
  mascot?: string;
}

interface FormDataState {
  age?: number;
  weight?: number;
  height?: number;
  sex?: string;
  fitnessGoal?: string[];
  activityLevel?: string;
  dietType?: string[];
}

const questions: Question[] = [
  {
    id: 1,
    question: "How old are you?",
    subtext: "We use this to calculate your daily calorie needs",
    name: "age",
    type: "number",
    mascot: "/mascot/steps/thinking.webp",
  },
  {
    id: 2,
    question: "What's your weight?",
    subtext: "In kilograms - this helps us personalize your meal plans",
    name: "weight",
    type: "number",
    mascot:
      "/mascot/steps/looking-at-fridge.webp",
  },
  {
    id: 3,
    question: "How tall are you?",
    subtext: "In centimeters - needed to calculate your metabolism",
    name: "height",
    type: "number",
    mascot: "/mascot/steps/running-happily.webp",
  },
  {
    id: 4,
    question: "What's your biological sex?",
    subtext:
      "Used with age, height and weight to estimate daily calories more accurately — you can change this later in Settings",
    name: "sex",
    type: "single-choice",
    options: [...SEX_OPTIONS],
    mascot: "/mascot/steps/thinking.webp",
  },
  {
    id: 5,
    question: "What are your fitness goals?",
    subtext: "Select all that apply",
    name: "fitnessGoal",
    type: "multi-choice",
    options: [...FITNESS_GOALS],
    mascot: "/mascot/steps/jogging.webp",
  },
  {
    id: 6,
    question: "What's your activity level?",
    subtext: "Be honest - this affects your calorie recommendations",
    name: "activityLevel",
    type: "single-choice",
    options: [...ACTIVITY_LEVELS],
    mascot: "/mascot/steps/running-happily.webp",
  },
  {
    id: 7,
    question: "What diets do you follow?",
    subtext: "Select all that apply - we'll customize recipes accordingly",
    name: "dietType",
    type: "multi-choice",
    options: [...DIET_PREFERENCES],
    mascot: "/mascot/steps/eating-salad.webp",
  },
];

export default function OnboardingPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<FormDataState>({
    age: 25,
    fitnessGoal: [],
    dietType: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const currentQuestion = questions[step];
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isLoaded && user) {
      fetch(`/api/users?clerkId=${encodeURIComponent(user.id)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.exists) {
            router.push("/dashboard");
          }
        })
        .catch(() => {});
    }
  }, [isLoaded, user, router]);

  const handleSubmit = useCallback(async () => {
    if (!user) {
      logger.debug("onboarding", "No user available");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const userData = {
        clerkId: user.id,
        email: user.emailAddresses[0]?.emailAddress || "",
        name: user.fullName || user.firstName || "",
        age: formData.age,
        weight: formData.weight,
        height: formData.height,
        sex: formData.sex,
        goals: formData.fitnessGoal?.join(", "),
        diet_preference: formData.dietType?.join(", ") || "None",
        activityLevel: formData.activityLevel,
      };

      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to save user data");
      }

      const result = await response.json();

      if (result.fallback) {
        storePendingUserData(userData);
      } else {
        clearPendingUserData();
      }

      router.push("/dashboard");
    } catch (error) {
      logger.warn("onboarding", "Failed to save user", error);
      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : "Failed to save your information. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [user, formData, router]);

  const handleNext = useCallback(() => {
    setSubmitError(null);
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  }, [step, handleSubmit]);

  const handlePrev = useCallback(() => {
    setSubmitError(null);
    if (step > 0) setStep(step - 1);
  }, [step]);

  const isAnswered = (q: Question): boolean => {
    const val = formData[q.name];
    if (q.type === "number") return typeof val === "number" && val > 0;
    if (q.type === "single-choice")
      return typeof val === "string" && val !== "";
    if (q.type === "multi-choice") return Array.isArray(val) && val.length > 0;
    return false;
  };

  useEffect(() => {
    if (currentQuestion.type === "number") {
      const timer = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [step, currentQuestion]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (isSubmitting) return;

      const num = Number(e.key);

      if (
        (currentQuestion.type === "single-choice" ||
          currentQuestion.type === "multi-choice") &&
        Number.isInteger(num) &&
        num >= 1 &&
        num <= (currentQuestion.options?.length || 0)
      ) {
        const selectedOption = currentQuestion.options![num - 1];
        setFormData((prev) => {
          if (currentQuestion.type === "single-choice") {
            const already =
              prev[currentQuestion.name as keyof FormDataState] ===
              selectedOption;
            return {
              ...prev,
              [currentQuestion.name]: already ? undefined : selectedOption,
            };
          }
          if (currentQuestion.type === "multi-choice") {
            const arr =
              (prev[currentQuestion.name as keyof FormDataState] as string[]) ||
              [];
            const already = arr.includes(selectedOption);

            if (selectedOption === "None") {
              return {
                ...prev,
                [currentQuestion.name]: already ? [] : ["None"],
              };
            }

            let newArr = arr.filter((v) => v !== "None");
            if (already) {
              newArr = newArr.filter((v) => v !== selectedOption);
            } else {
              newArr = [...newArr, selectedOption];
            }
            return {
              ...prev,
              [currentQuestion.name]: newArr,
            };
          }
          return prev;
        });
      }

      if (e.key === "Enter" || e.key === "NumpadEnter") {
        e.preventDefault();
        const val = formData[currentQuestion.name];
        let answered = false;
        if (currentQuestion.type === "number")
          answered = typeof val === "number" && val > 0;
        else if (currentQuestion.type === "single-choice")
          answered = typeof val === "string" && val !== "";
        else if (currentQuestion.type === "multi-choice")
          answered = Array.isArray(val) && val.length > 0;

        if (answered) handleNext();
      }

      if ((e.metaKey || e.ctrlKey) && e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [step, currentQuestion, formData, isSubmitting, handleNext, handlePrev]);

  if (isSubmitting) {
    return (
      <div className="flex h-dvh max-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-6">
        <div className="relative mb-6 h-32 w-32">
          <Image
            src="/mascot/steps/cooking.webp"
            alt="Setting up"
            fill
            sizes="128px"
            className="object-contain"
            priority
          />
        </div>
        <p className="text-center text-lg font-semibold text-foreground sm:text-xl">
          Setting up your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
      {/* Navbar */}
      <header className="mx-auto flex h-14 w-full max-w-2xl shrink-0 items-center justify-between px-4 sm:px-6">
        <div className="flex flex-row items-center gap-2">
          <Image
            src="/logo.png"
            alt="Thrive Logo"
            width={36}
            height={36}
            className="rounded-lg object-contain"
            priority
          />
          <h1 className="text-xl font-bold text-primary">Thrive</h1>
        </div>
        <SignOutButton>
          <button className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Sign Out
          </button>
        </SignOutButton>
      </header>

      {/* Progress Bar */}
      <div className="mx-auto mt-1 w-full max-w-2xl shrink-0 px-4 sm:px-6">
        <div className="px-1">
          <div className="mb-1.5 flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-baseline gap-1">
              Step{" "}
              <span className="font-semibold text-foreground">{step + 1}</span>{" "}
              of {questions.length}
            </span>
            <span className="inline-flex items-baseline gap-0.5">
              <span className="font-semibold text-primary">
                {Math.round(((step + 1) / questions.length) * 100)}
              </span>
              % Complete
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${((step + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <div className="mt-1.5 flex items-center gap-1.5" aria-hidden="true">
            {questions.map((q, index) => (
              <span
                key={q.id}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-300",
                  index <= step ? "bg-primary/70" : "bg-muted"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-center p-4 sm:p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="w-full max-w-2xl"
            >
              <div className="rounded-2xl bg-muted/30 p-4 sm:p-6">
                {/* Mascot */}
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center">
                  <div className="relative h-20 w-20">
                    <Image
                      src={
                        currentQuestion.mascot ||
                        "/mascot/steps/saying-hello.webp"
                      }
                      alt="Mascot"
                      fill
                      sizes="80px"
                      className="object-contain"
                      priority
                    />
                  </div>
                </div>

                {/* Question */}
                <div className="mb-5 text-center">
                  <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    {currentQuestion.question}
                  </h2>
                  {currentQuestion.subtext && (
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                      {currentQuestion.subtext}
                    </p>
                  )}
                </div>

                {/* Input based on type */}
                <div>
                  {currentQuestion.type === "number" && (
                    <div className="relative mx-auto max-w-sm">
                      <div className="rounded-xl border border-border bg-background px-4 py-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                        <input
                          ref={inputRef}
                          type="number"
                          min={1}
                          inputMode="numeric"
                          className="w-full bg-transparent px-2 py-1 text-center text-2xl font-semibold text-foreground focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          value={
                            formData[
                              currentQuestion.name as keyof FormDataState
                            ] ?? ""
                          }
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              [currentQuestion.name]: e.target.value
                                ? Math.max(1, Number(e.target.value))
                                : undefined,
                            }))
                          }
                          placeholder="0"
                        />
                      </div>
                      <p className="mt-2.5 text-center text-xs text-muted-foreground">
                        Press Enter to continue
                      </p>
                    </div>
                  )}

                  {(currentQuestion.type === "single-choice" ||
                    currentQuestion.type === "multi-choice") && (
                    <div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {currentQuestion.options!.map((opt, idx) => {
                          const arr =
                            currentQuestion.type === "multi-choice"
                              ? (formData[
                                  currentQuestion.name as keyof FormDataState
                                ] as string[]) || []
                              : [];
                          const isSelected =
                            currentQuestion.type === "single-choice"
                              ? formData[
                                  currentQuestion.name as keyof FormDataState
                                ] === opt
                              : arr.includes(opt);

                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                if (
                                  currentQuestion.type === "single-choice"
                                ) {
                                  setFormData((prev) => ({
                                    ...prev,
                                    [currentQuestion.name]: isSelected
                                      ? undefined
                                      : opt,
                                  }));
                                } else {
                                  setFormData((prev) => {
                                    const arr =
                                      (prev[
                                        currentQuestion.name as keyof FormDataState
                                      ] as string[]) || [];
                                    const already = arr.includes(opt);

                                    if (opt === "None") {
                                      return {
                                        ...prev,
                                        [currentQuestion.name]: already
                                          ? []
                                          : ["None"],
                                      };
                                    }

                                    let newArr = arr.filter(
                                      (v) => v !== "None"
                                    );
                                    if (already) {
                                      newArr = newArr.filter((v) => v !== opt);
                                    } else {
                                      newArr = [...newArr, opt];
                                    }
                                    return {
                                      ...prev,
                                      [currentQuestion.name]: newArr,
                                    };
                                  });
                                }
                              }}
                              aria-pressed={isSelected}
                              className={cn(
                                "group flex h-full w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                isSelected
                                  ? "border-primary bg-primary/10 text-primary"
                                  : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted"
                              )}
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  className={cn(
                                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold transition-colors",
                                    isSelected
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "border-border bg-muted text-muted-foreground"
                                  )}
                                >
                                  {idx + 1}
                                </span>
                                <span>{opt}</span>
                              </span>
                              {isSelected && (
                                <Check
                                  className="h-4 w-4 shrink-0 text-primary"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-3 text-center text-xs text-muted-foreground">
                        Press 1-{currentQuestion.options!.length} to select •
                        Enter to continue
                      </p>
                    </div>
                  )}
                </div>

                {submitError && (
                  <p
                    role="alert"
                    aria-live="assertive"
                    className="mt-4 rounded-xl border border-destructive/30 bg-destructive/[0.07] px-3 py-2 text-center text-xs font-medium text-destructive"
                  >
                    {submitError}
                  </p>
                )}

                {/* Navigation */}
                <div className="mt-5 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={step === 0}
                    className="min-h-11 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={!isAnswered(currentQuestion) || isSubmitting}
                    className="min-h-11 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {step === questions.length - 1 ? "Complete" : "Continue"}
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer hint */}
      <div className="shrink-0 pb-3 text-center sm:pb-4">
        <p className="text-xs text-muted-foreground">
          ← → arrow keys to navigate
        </p>
      </div>
    </div>
  );
}
