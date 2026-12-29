CREATE TABLE model_runs (
  alias TEXT NOT NULL COLLATE NOCASE,
  edition TEXT NOT NULL,
  protocol TEXT NOT NULL,
  answers TEXT NOT NULL,
  notes TEXT NOT NULL,
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (edition,alias)
);
