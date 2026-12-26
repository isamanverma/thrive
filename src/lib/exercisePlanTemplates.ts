import type {
  ExerciseCategory,
  ExerciseDifficulty,
  ExerciseFocus,
} from "./exercisePlans";

export interface ExercisePlanTemplateItem {
  dayOfWeek: number;
  order: number;
  name: string;
  category: ExerciseCategory;
  muscleGroup?: string | null;
  sets?: number | null;
  reps?: number | null;
  durationMinutes?: number | null;
  calories?: number | null;
  notes?: string | null;
}

export interface ExercisePlanTemplate {
  id: string;
  name: string;
  focus: ExerciseFocus;
  difficulty: ExerciseDifficulty;
  durationMinutes: number;
  frequencyPerWeek: number;
  description: string;
  isActive?: boolean;
  items: ExercisePlanTemplateItem[];
}

function item(
  dayOfWeek: number,
  order: number,
  name: string,
  category: ExerciseCategory,
  details: Omit<
    Partial<ExercisePlanTemplateItem>,
    "dayOfWeek" | "order" | "name" | "category"
  > = {},
): ExercisePlanTemplateItem {
  return {
    dayOfWeek,
    order,
    name,
    category,
    ...details,
  };
}

export const STARTER_PLAN_TEMPLATES: ExercisePlanTemplate[] = [
  {
    id: "full-body-strength",
    name: "Full Body Strength",
    focus: "Strength",
    difficulty: "Intermediate",
    durationMinutes: 45,
    frequencyPerWeek: 3,
    description:
      "Three full-body sessions a week to build balanced strength across every major muscle group.",
    isActive: true,
    items: [
      item(0, 0, "Back Squat", "strength", {
        muscleGroup: "Legs",
        sets: 4,
        reps: 8,
        durationMinutes: 12,
        calories: 110,
      }),
      item(0, 1, "Push-Up", "strength", {
        muscleGroup: "Chest",
        sets: 4,
        reps: 12,
        durationMinutes: 8,
        calories: 60,
      }),
      item(0, 2, "Bent-Over Row", "strength", {
        muscleGroup: "Back",
        sets: 4,
        reps: 10,
        durationMinutes: 10,
        calories: 80,
      }),
      item(2, 0, "Deadlift", "strength", {
        muscleGroup: "Posterior Chain",
        sets: 4,
        reps: 6,
        durationMinutes: 12,
        calories: 120,
      }),
      item(2, 1, "Overhead Press", "strength", {
        muscleGroup: "Shoulders",
        sets: 4,
        reps: 8,
        durationMinutes: 10,
        calories: 70,
      }),
      item(2, 2, "Hanging Knee Raise", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 12,
        durationMinutes: 6,
        calories: 40,
      }),
      item(4, 0, "Goblet Squat", "strength", {
        muscleGroup: "Legs",
        sets: 3,
        reps: 12,
        durationMinutes: 10,
        calories: 90,
      }),
      item(4, 1, "Incline Dumbbell Press", "strength", {
        muscleGroup: "Chest",
        sets: 3,
        reps: 10,
        durationMinutes: 8,
        calories: 65,
      }),
      item(4, 2, "Seated Cable Row", "strength", {
        muscleGroup: "Back",
        sets: 3,
        reps: 12,
        durationMinutes: 8,
        calories: 60,
      }),
    ],
  },
  {
    id: "morning-cardio-blast",
    name: "Morning Cardio Blast",
    focus: "Cardio",
    difficulty: "Beginner",
    durationMinutes: 30,
    frequencyPerWeek: 5,
    description:
      "Brisk morning cardio sessions that wake up your metabolism and steadily build endurance.",
    items: [
      item(0, 0, "Brisk Walk", "cardio", {
        muscleGroup: "Full Body",
        durationMinutes: 20,
        calories: 120,
      }),
      item(1, 0, "Jog Intervals", "cardio", {
        muscleGroup: "Full Body",
        durationMinutes: 15,
        calories: 180,
      }),
      item(2, 0, "Jump Rope", "cardio", {
        muscleGroup: "Full Body",
        durationMinutes: 10,
        calories: 130,
      }),
      item(3, 0, "Cycling", "cardio", {
        muscleGroup: "Legs",
        durationMinutes: 25,
        calories: 200,
      }),
      item(4, 0, "Stair Climber", "cardio", {
        muscleGroup: "Legs",
        durationMinutes: 15,
        calories: 150,
      }),
    ],
  },
  {
    id: "yoga-flow",
    name: "Yoga Flow",
    focus: "Flexibility",
    difficulty: "All Levels",
    durationMinutes: 20,
    frequencyPerWeek: 7,
    description:
      "Daily mobility and yoga flows to improve flexibility, balance, and recovery.",
    items: [
      item(0, 0, "Sun Salutation Flow", "flexibility", {
        muscleGroup: "Full Body",
        durationMinutes: 10,
        calories: 60,
      }),
      item(1, 0, "Hip Opener Flow", "flexibility", {
        muscleGroup: "Hips",
        durationMinutes: 8,
        calories: 45,
      }),
      item(2, 0, "Hamstring Stretch", "flexibility", {
        muscleGroup: "Hamstrings",
        durationMinutes: 6,
        calories: 30,
      }),
      item(3, 0, "Shoulder Mobility", "mobility", {
        muscleGroup: "Shoulders",
        durationMinutes: 6,
        calories: 25,
      }),
      item(4, 0, "Core & Balance Flow", "flexibility", {
        muscleGroup: "Core",
        durationMinutes: 10,
        calories: 55,
      }),
      item(5, 0, "Gentle Backbend Flow", "flexibility", {
        muscleGroup: "Back",
        durationMinutes: 8,
        calories: 40,
      }),
      item(6, 0, "Restorative Cool-Down", "flexibility", {
        muscleGroup: "Full Body",
        durationMinutes: 12,
        calories: 35,
      }),
    ],
  },
  {
    id: "hiit-circuit",
    name: "HIIT Circuit",
    focus: "High Intensity",
    difficulty: "Advanced",
    durationMinutes: 25,
    frequencyPerWeek: 3,
    description:
      "Short, intense circuits that torch calories and push your conditioning to the next level.",
    items: [
      item(0, 0, "Burpees", "hiit", {
        muscleGroup: "Full Body",
        sets: 4,
        reps: 12,
        calories: 40,
      }),
      item(0, 1, "Mountain Climbers", "hiit", {
        muscleGroup: "Core",
        sets: 4,
        durationMinutes: 2,
        calories: 35,
        notes: "30 seconds on, 15 seconds rest",
      }),
      item(0, 2, "Box Jumps", "hiit", {
        muscleGroup: "Legs",
        sets: 4,
        reps: 10,
        calories: 35,
      }),
      item(2, 0, "Kettlebell Swings", "hiit", {
        muscleGroup: "Posterior Chain",
        sets: 4,
        reps: 15,
        calories: 45,
      }),
      item(2, 1, "Sprint Intervals", "cardio", {
        muscleGroup: "Legs",
        sets: 6,
        durationMinutes: 1,
        calories: 50,
        notes: "30 seconds sprint, 30 seconds walk",
      }),
      item(2, 2, "Jump Squats", "hiit", {
        muscleGroup: "Legs",
        sets: 4,
        reps: 12,
        calories: 35,
      }),
      item(4, 0, "Burpees", "hiit", {
        muscleGroup: "Full Body",
        sets: 4,
        reps: 12,
        calories: 40,
      }),
      item(4, 1, "Plank Jacks", "hiit", {
        muscleGroup: "Core",
        sets: 4,
        durationMinutes: 2,
        calories: 25,
      }),
      item(4, 2, "Battle Ropes", "hiit", {
        muscleGroup: "Arms",
        sets: 4,
        durationMinutes: 2,
        calories: 40,
      }),
    ],
  },
  {
    id: "core-strength",
    name: "Core Strength",
    focus: "Strength",
    difficulty: "Intermediate",
    durationMinutes: 15,
    frequencyPerWeek: 4,
    description:
      "Focused core work for stability, posture, and athletic power in just fifteen minutes.",
    items: [
      item(0, 0, "Plank", "strength", {
        muscleGroup: "Core",
        sets: 3,
        notes: "45 second hold",
        durationMinutes: 2,
        calories: 20,
      }),
      item(0, 1, "Russian Twists", "strength", {
        muscleGroup: "Obliques",
        sets: 3,
        reps: 20,
        durationMinutes: 3,
        calories: 25,
      }),
      item(1, 0, "Leg Raises", "strength", {
        muscleGroup: "Lower Abs",
        sets: 3,
        reps: 12,
        durationMinutes: 4,
        calories: 30,
      }),
      item(1, 1, "Dead Bug", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 10,
        durationMinutes: 3,
        calories: 20,
      }),
      item(3, 0, "Side Plank", "strength", {
        muscleGroup: "Obliques",
        sets: 3,
        notes: "30 second hold per side",
        durationMinutes: 3,
        calories: 20,
      }),
      item(3, 1, "Hollow Hold", "strength", {
        muscleGroup: "Core",
        sets: 3,
        notes: "30 second hold",
        durationMinutes: 3,
        calories: 25,
      }),
      item(5, 0, "Cable Crunch", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 15,
        durationMinutes: 4,
        calories: 30,
      }),
      item(5, 1, "Bird Dog", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 12,
        durationMinutes: 4,
        calories: 20,
      }),
    ],
  },
  {
    id: "evening-stretch",
    name: "Evening Stretch",
    focus: "Flexibility",
    difficulty: "Beginner",
    durationMinutes: 10,
    frequencyPerWeek: 7,
    description:
      "Unwind with a short evening stretch routine designed to release tension before bed.",
    items: [
      item(0, 0, "Neck & Shoulder Release", "mobility", {
        muscleGroup: "Neck",
        durationMinutes: 3,
        calories: 10,
      }),
      item(1, 0, "Child's Pose", "flexibility", {
        muscleGroup: "Back",
        durationMinutes: 2,
        calories: 8,
      }),
      item(2, 0, "Cat-Cow Flow", "mobility", {
        muscleGroup: "Spine",
        durationMinutes: 3,
        calories: 12,
      }),
      item(3, 0, "Seated Forward Fold", "flexibility", {
        muscleGroup: "Hamstrings",
        durationMinutes: 3,
        calories: 10,
      }),
      item(4, 0, "Figure-Four Stretch", "flexibility", {
        muscleGroup: "Hips",
        durationMinutes: 3,
        calories: 10,
      }),
      item(5, 0, "Supine Spinal Twist", "flexibility", {
        muscleGroup: "Spine",
        durationMinutes: 4,
        calories: 12,
      }),
      item(6, 0, "Full-Body Cool-Down", "flexibility", {
        muscleGroup: "Full Body",
        durationMinutes: 5,
        calories: 15,
      }),
    ],
  },
];

export function getStarterTemplate(id: string): ExercisePlanTemplate | undefined {
  return STARTER_PLAN_TEMPLATES.find((template) => template.id === id);
}
