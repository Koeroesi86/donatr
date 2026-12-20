export const needCategories = ['food', 'clothes', 'hygiene', 'cleaning', 'medical', 'other'] as const;

export type NeedCategory = (typeof needCategories)[number];
