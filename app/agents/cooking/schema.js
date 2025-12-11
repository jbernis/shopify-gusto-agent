import { z } from "zod";

export const UserRequest = z.object({
  recipeRequest: z.string().min(1, "recipeRequest is required"),
  userTools: z.array(z.string().min(1)).default([])
});

export const ChefOutput = z.object({
  shortDescription: z.string().min(1),
  toolsNeeded: z.array(z.string().min(1))
});

export const InventoryItem = z.object({
  name: z.string().min(1),
  available: z.boolean(),
  alternative: z.string().min(1).optional()
});

export const InventoryCheck = z.object({
  tools: z.array(InventoryItem)
});

export const Synthesis = z.object({
  recipeSummary: z.string().min(1),
  requiredTools: z.array(z.string().min(1)),
  haveAlready: z.array(z.string().min(1)),
  needToAcquire: z.array(z.string().min(1)),
  substitutes: z.array(
    z.object({
      name: z.string().min(1),
      alternative: z.string().min(1)
    })
  )
});
