-- Keep the current Solutions Hubs role first, followed by Digital Engineering Tech
-- and the earlier Solutions Hubs role.
UPDATE "Experience"
SET "sortOrder" = CASE "slug"
    WHEN 'solution-hubs-current' THEN 1
    WHEN 'digital-engineering-tech' THEN 2
    WHEN 'solution-hubs' THEN 3
    WHEN 'securelink' THEN 4
    WHEN 'linn-it-solutions' THEN 5
    WHEN 'sunflower-it-solutions' THEN 6
    ELSE "sortOrder"
END
WHERE "slug" IN (
    'solution-hubs-current',
    'digital-engineering-tech',
    'solution-hubs',
    'securelink',
    'linn-it-solutions',
    'sunflower-it-solutions'
);
