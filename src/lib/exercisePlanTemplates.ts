import type {
  ExerciseCategory,
  ExerciseDifficulty,
  ExerciseFocus,
} from "./exercisePlans";

export interface ExercisePlanTemplateItem {
  dayOfWeek: number;
  order: number;
  exerciseId: string;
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
  exerciseId: string,
  name: string,
  category: ExerciseCategory,
  details: Omit<
    Partial<ExercisePlanTemplateItem>,
    "dayOfWeek" | "order" | "exerciseId" | "name" | "category"
  > = {},
): ExercisePlanTemplateItem {
  return {
    dayOfWeek,
    order,
    exerciseId,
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
      "Three full-body sessions a week built on compound lifts for balanced strength across every major muscle group.",
    isActive: true,
    items: [
      item(0, 0, "0043", "Barbell Full Squat", "strength", {
        muscleGroup: "Glutes",
        sets: 4,
        reps: 8,
        durationMinutes: 12,
        calories: 110,
      }),
      item(0, 1, "0025", "Barbell Bench Press", "strength", {
        muscleGroup: "Chest",
        sets: 4,
        reps: 8,
        durationMinutes: 10,
        calories: 90,
      }),
      item(0, 2, "0027", "Barbell Bent Over Row", "strength", {
        muscleGroup: "Back",
        sets: 4,
        reps: 10,
        durationMinutes: 10,
        calories: 80,
      }),
      item(2, 0, "0032", "Barbell Deadlift", "strength", {
        muscleGroup: "Posterior Chain",
        sets: 4,
        reps: 6,
        durationMinutes: 14,
        calories: 120,
      }),
      item(2, 1, "0405", "Dumbbell Seated Shoulder Press", "strength", {
        muscleGroup: "Shoulders",
        sets: 3,
        reps: 10,
        durationMinutes: 8,
        calories: 65,
      }),
      item(2, 2, "0472", "Hanging Leg Raise", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 12,
        durationMinutes: 6,
        calories: 40,
      }),
      item(4, 0, "0336", "Dumbbell Lunge", "strength", {
        muscleGroup: "Legs",
        sets: 3,
        reps: 12,
        durationMinutes: 10,
        calories: 90,
      }),
      item(4, 1, "0652", "Pull-Up", "strength", {
        muscleGroup: "Back",
        sets: 3,
        reps: 8,
        durationMinutes: 8,
        calories: 70,
      }),
      item(4, 2, "0334", "Dumbbell Lateral Raise", "strength", {
        muscleGroup: "Shoulders",
        sets: 3,
        reps: 12,
        durationMinutes: 6,
        calories: 45,
      }),
    ],
  },
  {
    id: "upper-body-strength",
    name: "Upper Body Strength",
    focus: "Strength",
    difficulty: "Intermediate",
    durationMinutes: 40,
    frequencyPerWeek: 3,
    description:
      "Push and pull sessions that balance pressing, rowing, arms, and shoulder health.",
    items: [
      item(0, 0, "0025", "Barbell Bench Press", "strength", {
        muscleGroup: "Chest",
        sets: 4,
        reps: 8,
        durationMinutes: 10,
        calories: 90,
      }),
      item(0, 1, "0027", "Barbell Bent Over Row", "strength", {
        muscleGroup: "Back",
        sets: 4,
        reps: 10,
        durationMinutes: 10,
        calories: 80,
      }),
      item(0, 2, "0405", "Dumbbell Seated Shoulder Press", "strength", {
        muscleGroup: "Shoulders",
        sets: 3,
        reps: 10,
        durationMinutes: 8,
        calories: 65,
      }),
      item(0, 3, "0200", "Cable Pushdown (With Rope Attachment)", "strength", {
        muscleGroup: "Triceps",
        sets: 3,
        reps: 12,
        durationMinutes: 6,
        calories: 40,
      }),
      item(2, 0, "0652", "Pull-Up", "strength", {
        muscleGroup: "Back",
        sets: 4,
        reps: 8,
        durationMinutes: 8,
        calories: 70,
      }),
      item(2, 1, "0279", "Decline Push-Up", "strength", {
        muscleGroup: "Chest",
        sets: 3,
        reps: 12,
        durationMinutes: 7,
        calories: 55,
      }),
      item(2, 2, "0294", "Dumbbell Biceps Curl", "strength", {
        muscleGroup: "Biceps",
        sets: 3,
        reps: 12,
        durationMinutes: 6,
        calories: 40,
      }),
      item(2, 3, "0334", "Dumbbell Lateral Raise", "strength", {
        muscleGroup: "Shoulders",
        sets: 3,
        reps: 12,
        durationMinutes: 6,
        calories: 45,
      }),
      item(4, 0, "0150", "Cable Bar Lateral Pulldown", "strength", {
        muscleGroup: "Back",
        sets: 4,
        reps: 10,
        durationMinutes: 9,
        calories: 70,
      }),
      item(4, 1, "0814", "Triceps Dip", "strength", {
        muscleGroup: "Triceps",
        sets: 3,
        reps: 10,
        durationMinutes: 7,
        calories: 55,
      }),
      item(4, 2, "0313", "Dumbbell Hammer Curl", "strength", {
        muscleGroup: "Biceps",
        sets: 3,
        reps: 12,
        durationMinutes: 6,
        calories: 40,
      }),
    ],
  },
  {
    id: "lower-body-strength",
    name: "Lower Body Strength",
    focus: "Strength",
    difficulty: "Beginner",
    durationMinutes: 40,
    frequencyPerWeek: 3,
    description:
      "Squat, hinge, lunge, and calf work for strong legs and a resilient lower body.",
    items: [
      item(0, 0, "0043", "Barbell Full Squat", "strength", {
        muscleGroup: "Glutes",
        sets: 4,
        reps: 8,
        durationMinutes: 12,
        calories: 110,
      }),
      item(0, 1, "0085", "Barbell Romanian Deadlift", "strength", {
        muscleGroup: "Hamstrings",
        sets: 4,
        reps: 10,
        durationMinutes: 10,
        calories: 90,
      }),
      item(0, 2, "0336", "Dumbbell Lunge", "strength", {
        muscleGroup: "Legs",
        sets: 3,
        reps: 12,
        durationMinutes: 10,
        calories: 90,
      }),
      item(0, 3, "1373", "Bodyweight Standing Calf Raise", "strength", {
        muscleGroup: "Calves",
        sets: 3,
        reps: 15,
        durationMinutes: 4,
        calories: 25,
      }),
      item(2, 0, "0032", "Barbell Deadlift", "strength", {
        muscleGroup: "Posterior Chain",
        sets: 4,
        reps: 6,
        durationMinutes: 14,
        calories: 120,
      }),
      item(2, 1, "0042", "Barbell Front Squat", "strength", {
        muscleGroup: "Quads",
        sets: 3,
        reps: 8,
        durationMinutes: 10,
        calories: 90,
      }),
      item(2, 2, "3013", "Low Glute Bridge on Floor", "strength", {
        muscleGroup: "Glutes",
        sets: 3,
        reps: 15,
        durationMinutes: 5,
        calories: 35,
      }),
      item(4, 0, "0336", "Dumbbell Lunge", "strength", {
        muscleGroup: "Legs",
        sets: 4,
        reps: 10,
        durationMinutes: 10,
        calories: 90,
      }),
      item(4, 1, "0431", "Dumbbell Step-Up", "strength", {
        muscleGroup: "Glutes",
        sets: 3,
        reps: 12,
        durationMinutes: 8,
        calories: 70,
      }),
      item(4, 2, "0085", "Barbell Romanian Deadlift", "strength", {
        muscleGroup: "Hamstrings",
        sets: 3,
        reps: 10,
        durationMinutes: 8,
        calories: 75,
      }),
    ],
  },
  {
    id: "core-and-abs",
    name: "Core & Abs",
    focus: "Strength",
    difficulty: "Beginner",
    durationMinutes: 20,
    frequencyPerWeek: 4,
    description:
      "Short core sessions covering anti-extension, rotation, and lower-ab strength.",
    items: [
      item(0, 0, "0276", "Dead Bug", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 10,
        durationMinutes: 4,
        calories: 25,
      }),
      item(0, 1, "0001", "3/4 Sit-Up", "strength", {
        muscleGroup: "Abs",
        sets: 3,
        reps: 15,
        durationMinutes: 4,
        calories: 30,
      }),
      item(0, 2, "0464", "Front Plank with Twist", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 12,
        durationMinutes: 4,
        calories: 25,
      }),
      item(1, 0, "0472", "Hanging Leg Raise", "strength", {
        muscleGroup: "Lower Abs",
        sets: 3,
        reps: 12,
        durationMinutes: 5,
        calories: 35,
      }),
      item(1, 1, "0687", "Russian Twist", "strength", {
        muscleGroup: "Obliques",
        sets: 3,
        reps: 20,
        durationMinutes: 4,
        calories: 30,
      }),
      item(3, 0, "0003", "Air Bike", "strength", {
        muscleGroup: "Obliques",
        sets: 3,
        reps: 20,
        durationMinutes: 4,
        calories: 30,
      }),
      item(3, 1, "0267", "Crunch (Hands Overhead)", "strength", {
        muscleGroup: "Abs",
        sets: 3,
        reps: 15,
        durationMinutes: 4,
        calories: 25,
      }),
      item(5, 0, "0276", "Dead Bug", "strength", {
        muscleGroup: "Core",
        sets: 3,
        reps: 12,
        durationMinutes: 4,
        calories: 25,
      }),
      item(5, 1, "3544", "Bodyweight Incline Side Plank", "strength", {
        muscleGroup: "Obliques",
        sets: 3,
        reps: 10,
        durationMinutes: 4,
        calories: 25,
      }),
    ],
  },
  {
    id: "cardio-conditioning",
    name: "Cardio Conditioning",
    focus: "Cardio",
    difficulty: "Intermediate",
    durationMinutes: 25,
    frequencyPerWeek: 3,
    description:
      "Bodyweight conditioning circuits that raise your heart rate and build endurance.",
    items: [
      item(0, 0, "1160", "Burpee", "hiit", {
        muscleGroup: "Full Body",
        sets: 4,
        reps: 12,
        durationMinutes: 6,
        calories: 60,
      }),
      item(0, 1, "0630", "Mountain Climber", "hiit", {
        muscleGroup: "Core",
        sets: 4,
        reps: 30,
        durationMinutes: 4,
        calories: 40,
        notes: "30 seconds on, 15 seconds rest",
      }),
      item(0, 2, "2612", "Jump Rope", "cardio", {
        muscleGroup: "Full Body",
        sets: 3,
        durationMinutes: 2,
        calories: 40,
      }),
      item(0, 3, "0549", "Kettlebell Swing", "hiit", {
        muscleGroup: "Posterior Chain",
        sets: 4,
        reps: 15,
        durationMinutes: 5,
        calories: 50,
      }),
      item(2, 0, "0501", "Jack Burpee", "hiit", {
        muscleGroup: "Full Body",
        sets: 4,
        reps: 12,
        durationMinutes: 6,
        calories: 60,
      }),
      item(2, 1, "0685", "Run", "cardio", {
        muscleGroup: "Full Body",
        durationMinutes: 12,
        calories: 140,
      }),
      item(2, 2, "3361", "Skater Hops", "hiit", {
        muscleGroup: "Legs",
        sets: 4,
        reps: 20,
        durationMinutes: 4,
        calories: 45,
      }),
      item(4, 0, "0630", "Mountain Climber", "hiit", {
        muscleGroup: "Core",
        sets: 4,
        reps: 30,
        durationMinutes: 4,
        calories: 40,
        notes: "30 seconds on, 15 seconds rest",
      }),
      item(4, 1, "1160", "Burpee", "hiit", {
        muscleGroup: "Full Body",
        sets: 4,
        reps: 12,
        durationMinutes: 6,
        calories: 60,
      }),
      item(4, 2, "2612", "Jump Rope", "cardio", {
        muscleGroup: "Full Body",
        sets: 3,
        durationMinutes: 2,
        calories: 40,
      }),
    ],
  },
  {
    id: "mobility-recovery",
    name: "Mobility & Recovery",
    focus: "Flexibility",
    difficulty: "All Levels",
    durationMinutes: 15,
    frequencyPerWeek: 7,
    description:
      "Gentle stretches and mobility holds to loosen hips, shoulders, spine, and calves.",
    items: [
      item(0, 0, "1494", "Butterfly Yoga Pose", "flexibility", {
        muscleGroup: "Hips",
        durationMinutes: 3,
        calories: 15,
      }),
      item(0, 1, "1405", "Back Pec Stretch", "flexibility", {
        muscleGroup: "Chest",
        durationMinutes: 3,
        calories: 15,
      }),
      item(1, 0, "1511", "Hamstring Stretch", "flexibility", {
        muscleGroup: "Hamstrings",
        durationMinutes: 3,
        calories: 15,
      }),
      item(1, 1, "1403", "Neck Side Stretch", "mobility", {
        muscleGroup: "Neck",
        durationMinutes: 2,
        calories: 10,
      }),
      item(2, 0, "1363", "Spine Stretch", "mobility", {
        muscleGroup: "Spine",
        durationMinutes: 3,
        calories: 15,
      }),
      item(2, 1, "1377", "Calf Stretch with Hands Against Wall", "flexibility", {
        muscleGroup: "Calves",
        durationMinutes: 3,
        calories: 15,
      }),
      item(3, 0, "1271", "Chest and Front of Shoulder Stretch", "flexibility", {
        muscleGroup: "Chest",
        durationMinutes: 3,
        calories: 15,
      }),
      item(3, 1, "1424", "Seated Glute Stretch", "flexibility", {
        muscleGroup: "Glutes",
        durationMinutes: 3,
        calories: 15,
      }),
      item(4, 0, "1512", "All Fours Squad Stretch", "flexibility", {
        muscleGroup: "Quads",
        durationMinutes: 3,
        calories: 15,
      }),
      item(4, 1, "0643", "Overhead Triceps Stretch", "flexibility", {
        muscleGroup: "Triceps",
        durationMinutes: 2,
        calories: 10,
      }),
      item(5, 0, "1587", "Seated Wide Angle Pose Sequence", "flexibility", {
        muscleGroup: "Hamstrings",
        durationMinutes: 4,
        calories: 20,
      }),
      item(5, 1, "0613", "Lying (Side) Quads Stretch", "flexibility", {
        muscleGroup: "Quads",
        durationMinutes: 3,
        calories: 15,
      }),
      item(6, 0, "2329", "Spine Twist", "mobility", {
        muscleGroup: "Spine",
        durationMinutes: 4,
        calories: 20,
      }),
      item(6, 1, "1377", "Calf Stretch with Hands Against Wall", "flexibility", {
        muscleGroup: "Calves",
        durationMinutes: 3,
        calories: 15,
      }),
    ],
  },
];

export function getStarterTemplate(id: string): ExercisePlanTemplate | undefined {
  return STARTER_PLAN_TEMPLATES.find((template) => template.id === id);
}
