USE civic_events_db;

SELECT e.event_id, e.title AS event_title, e.city, e.start_date, u.full_name AS user_name
FROM Registrations r
JOIN Events e ON r.event_id = e.event_id
JOIN Users u ON r.user_id = u.user_id
WHERE u.user_id = 1
  AND e.city = u.city
  AND e.status = 'upcoming'
ORDER BY e.start_date ASC;


SELECT e.event_id, e.title AS event_title, AVG(f.rating) AS avg_rating, COUNT(f.feedback_id) AS feedback_count
FROM Events e
JOIN Feedback f ON e.event_id = f.event_id
GROUP BY e.event_id, e.title
HAVING COUNT(f.feedback_id) >= 10
ORDER BY avg_rating DESC;


SELECT user_id, full_name, email, registration_date
FROM Users
WHERE user_id NOT IN (
    SELECT DISTINCT user_id
    FROM Registrations
    WHERE registration_date >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
);


SELECT event_id, COUNT(session_id) AS peak_sessions_count
FROM Sessions
WHERE TIME(start_time) >= '10:00:00' AND TIME(end_time) <= '12:00:00'
GROUP BY event_id;


SELECT u.city, COUNT(DISTINCT r.registration_id) AS distinct_registrations
FROM Users u
JOIN Registrations r ON u.user_id = r.user_id
GROUP BY u.city
ORDER BY distinct_registrations DESC
LIMIT 5;


SELECT e.event_id, e.title AS event_title,
       SUM(CASE WHEN r.resource_type = 'pdf' THEN 1 ELSE 0 END) AS pdf_count,
       SUM(CASE WHEN r.resource_type = 'image' THEN 1 ELSE 0 END) AS image_count,
       SUM(CASE WHEN r.resource_type = 'link' THEN 1 ELSE 0 END) AS link_count,
       COUNT(r.resource_id) AS total_resources_count
FROM Events e
LEFT JOIN Resources r ON e.event_id = r.event_id
GROUP BY e.event_id, e.title;


SELECT u.user_id, u.full_name AS user_name, e.title AS event_title, f.rating, f.comments
FROM Feedback f
JOIN Users u ON f.user_id = u.user_id
JOIN Events e ON f.event_id = e.event_id
WHERE f.rating < 3;


SELECT e.event_id, e.title AS event_title, COUNT(s.session_id) AS sessions_count
FROM Events e
LEFT JOIN Sessions s ON e.event_id = s.event_id
WHERE e.status = 'upcoming'
GROUP BY e.event_id, e.title;


SELECT u.user_id AS organizer_id, u.full_name AS organizer_name,
       SUM(CASE WHEN e.status = 'upcoming' THEN 1 ELSE 0 END) AS upcoming_events,
       SUM(CASE WHEN e.status = 'completed' THEN 1 ELSE 0 END) AS completed_events,
       SUM(CASE WHEN e.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_events,
       COUNT(e.event_id) AS total_events_created
FROM Users u
JOIN Events e ON u.user_id = e.organizer_id
GROUP BY u.user_id, u.full_name;


SELECT DISTINCT e.event_id, e.title AS event_title
FROM Events e
JOIN Registrations r ON e.event_id = r.event_id
WHERE e.event_id NOT IN (
    SELECT DISTINCT event_id FROM Feedback
);


SELECT registration_date, COUNT(user_id) AS new_users_registered
FROM Users
WHERE registration_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY registration_date
ORDER BY registration_date DESC;


SELECT event_id, COUNT(session_id) AS session_count
FROM Sessions
GROUP BY event_id
HAVING COUNT(session_id) = (
    SELECT MAX(session_cnt)
    FROM (
        SELECT COUNT(session_id) AS session_cnt
        FROM Sessions
        GROUP BY event_id
    ) AS temp
);


SELECT e.city, AVG(f.rating) AS average_feedback_rating, COUNT(f.feedback_id) AS total_feedbacks
FROM Events e
JOIN Feedback f ON e.event_id = f.event_id
GROUP BY e.city;


SELECT e.event_id, e.title AS event_title, COUNT(r.registration_id) AS total_registrations
FROM Events e
LEFT JOIN Registrations r ON e.event_id = r.event_id
GROUP BY e.event_id, e.title
ORDER BY total_registrations DESC
LIMIT 3;


SELECT s1.event_id, e.title AS event_title,
       s1.session_id AS session_1_id, s1.title AS session_1_title, s1.start_time AS session_1_start, s1.end_time AS session_1_end,
       s2.session_id AS session_2_id, s2.title AS session_2_title, s2.start_time AS session_2_start, s2.end_time AS session_2_end
FROM Sessions s1
JOIN Sessions s2 ON s1.event_id = s2.event_id AND s1.session_id < s2.session_id
JOIN Events e ON s1.event_id = e.event_id
WHERE s1.start_time < s2.end_time AND s1.end_time > s2.start_time;


SELECT user_id, full_name, email, registration_date
FROM Users
WHERE registration_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
  AND user_id NOT IN (SELECT DISTINCT user_id FROM Registrations);


SELECT speaker_name, COUNT(session_id) AS sessions_handled, COUNT(DISTINCT event_id) AS events_count
FROM Sessions
GROUP BY speaker_name
HAVING COUNT(session_id) > 1;


SELECT event_id, title AS event_title
FROM Events
WHERE event_id NOT IN (SELECT DISTINCT event_id FROM Resources);


SELECT e.event_id, e.title AS event_title,
       (SELECT COUNT(r.registration_id) FROM Registrations r WHERE r.event_id = e.event_id) AS total_registrations,
       AVG(f.rating) AS average_feedback_rating
FROM Events e
LEFT JOIN Feedback f ON e.event_id = f.event_id
WHERE e.status = 'completed'
GROUP BY e.event_id, e.title;


SELECT u.user_id, u.full_name AS user_name,
       COUNT(DISTINCT CASE WHEN e.status = 'completed' THEN r.event_id END) AS events_attended,
       COUNT(DISTINCT f.feedback_id) AS feedbacks_submitted
FROM Users u
LEFT JOIN Registrations r ON u.user_id = r.user_id
LEFT JOIN Events e ON r.event_id = e.event_id
LEFT JOIN Feedback f ON u.user_id = f.user_id
GROUP BY u.user_id, u.full_name;


SELECT u.user_id, u.full_name AS user_name, COUNT(f.feedback_id) AS feedback_count
FROM Users u
JOIN Feedback f ON u.user_id = f.user_id
GROUP BY u.user_id, u.full_name
ORDER BY feedback_count DESC
LIMIT 5;


SELECT user_id, event_id, COUNT(registration_id) AS registration_count
FROM Registrations
GROUP BY user_id, event_id
HAVING COUNT(registration_id) > 1;


SELECT DATE_FORMAT(registration_date, '%Y-%m') AS registration_month, COUNT(registration_id) AS registration_count
FROM Registrations
WHERE registration_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
GROUP BY registration_month
ORDER BY registration_month ASC;


SELECT e.event_id, e.title AS event_title,
       AVG(TIMESTAMPDIFF(MINUTE, s.start_time, s.end_time)) AS average_session_duration_minutes
FROM Events e
JOIN Sessions s ON e.event_id = s.event_id
GROUP BY e.event_id, e.title;


SELECT event_id, title AS event_title
FROM Events
WHERE event_id NOT IN (SELECT DISTINCT event_id FROM Sessions);
