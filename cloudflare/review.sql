-- Candidate scores only. Batches do not prove independent installations.
SELECT json_extract(j.value,'$.host') AS host, count(*) AS batches,
       round(avg(json_extract(j.value,'$.score')),1) AS score,
       min(json_extract(j.value,'$.score')) AS low,
       max(json_extract(j.value,'$.score')) AS high
FROM reports r, json_each(r.payload) j
WHERE r.day >= CAST(unixepoch()/86400 AS INTEGER)-14
GROUP BY host HAVING count(*) >= 5 ORDER BY batches DESC;
