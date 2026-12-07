ALTER TABLE applications
	ADD COLUMN archive_folder VARCHAR(64) NULL AFTER status;

UPDATE applications
SET archive_folder = CASE
	WHEN type = 'transport' THEN 'transport_requests'
	WHEN type = 'duty travel' THEN 'authority_to_travel_approved'
	ELSE NULL
END
WHERE status = 'approved';
