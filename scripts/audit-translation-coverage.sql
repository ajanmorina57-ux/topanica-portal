-- Read-only coverage audit. Run against the target database after configuring psql.
SELECT 'articles' AS content_type, languages.locale,
       count(*) AS total,
       count(*) FILTER (WHERE t.article_id IS NULL) AS missing,
       count(*) FILTER (WHERE t.article_id IS NOT NULL AND
         (btrim(t.title) = '' OR btrim(t.summary) = '' OR btrim(t.body) = '')) AS incomplete,
       count(*) FILTER (WHERE t.article_id IS NOT NULL AND
         btrim(t.title) <> '' AND btrim(t.summary) <> '' AND btrim(t.body) <> '') AS complete
FROM articles a
CROSS JOIN (VALUES ('en'::text), ('de'::text)) languages(locale)
LEFT JOIN article_translations t ON t.article_id=a.id AND t.locale=languages.locale
GROUP BY languages.locale
UNION ALL
SELECT 'history', languages.locale, count(*),
       count(*) FILTER (WHERE t.history_entry_id IS NULL),
       count(*) FILTER (WHERE t.history_entry_id IS NOT NULL AND
         (btrim(t.era_year) = '' OR btrim(t.title) = '' OR btrim(t.content) = '')),
       count(*) FILTER (WHERE t.history_entry_id IS NOT NULL AND
         btrim(t.era_year) <> '' AND btrim(t.title) <> '' AND btrim(t.content) <> '')
FROM history_entries h
CROSS JOIN (VALUES ('en'::text), ('de'::text)) languages(locale)
LEFT JOIN history_entry_translations t ON t.history_entry_id=h.id AND t.locale=languages.locale
GROUP BY languages.locale
UNION ALL
SELECT 'gallery', languages.locale, count(*),
       count(*) FILTER (WHERE t.gallery_photo_id IS NULL),
       count(*) FILTER (WHERE t.gallery_photo_id IS NOT NULL AND btrim(t.title) = ''),
       count(*) FILTER (WHERE t.gallery_photo_id IS NOT NULL AND btrim(t.title) <> '')
FROM gallery_photos g
CROSS JOIN (VALUES ('en'::text), ('de'::text)) languages(locale)
LEFT JOIN gallery_photo_translations t ON t.gallery_photo_id=g.id AND t.locale=languages.locale
GROUP BY languages.locale
ORDER BY 1, 2;
