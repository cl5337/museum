-- CreateTable
CREATE TABLE "unit_info" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_name" TEXT NOT NULL,
    "unit_category" TEXT NOT NULL,
    "unit_address" TEXT NOT NULL,
    "legal_person" TEXT NOT NULL,
    "fire_officer" TEXT NOT NULL,
    "fire_level" TEXT NOT NULL DEFAULT '一级',
    "contact_phone" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "department" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dept_code" TEXT NOT NULL,
    "dept_name" TEXT NOT NULL,
    "parent_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "department_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "department" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dept_responsibility" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dept_id" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "position_name" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "dept_responsibility_dept_id_fkey" FOREIGN KEY ("dept_id") REFERENCES "department" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "position" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dept_id" INTEGER NOT NULL,
    "pos_title" TEXT NOT NULL,
    "duty_desc" TEXT,
    "cert_required" TEXT,
    "clause_ids" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "position_dept_id_fkey" FOREIGN KEY ("dept_id") REFERENCES "department" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "fire_facility" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "facility_name" TEXT NOT NULL,
    "functional_system" TEXT NOT NULL,
    "location" TEXT,
    "model" TEXT,
    "status" TEXT NOT NULL DEFAULT '正常',
    "has_backup" BOOLEAN NOT NULL DEFAULT false,
    "backup_status" TEXT,
    "last_check_date" DATETIME,
    "next_check_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "fire_facility_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "building" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "building_name" TEXT NOT NULL,
    "floors" INTEGER NOT NULL DEFAULT 1,
    "area" REAL NOT NULL DEFAULT 0,
    "fire_rating" TEXT,
    "year_built" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "building_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "personnel" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "department_id" INTEGER,
    "name" TEXT NOT NULL,
    "position" TEXT,
    "person_type" TEXT,
    "phone" TEXT,
    "is_full_time" BOOLEAN NOT NULL DEFAULT true,
    "fire_training_completed" BOOLEAN NOT NULL DEFAULT false,
    "cert_type" TEXT,
    "cert_no" TEXT,
    "work_type" TEXT,
    "team_role" TEXT,
    "join_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "personnel_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "personnel_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "department" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "hazard_factor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "key_area_id" INTEGER,
    "risk_level" TEXT NOT NULL DEFAULT '中',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "risk_coupling" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "trigger_date" DATETIME NOT NULL,
    "factor_ids" TEXT NOT NULL,
    "coupling_level" TEXT NOT NULL,
    "block_command" TEXT,
    "status" TEXT NOT NULL DEFAULT '预警中',
    "resolved_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "emergency_verify" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "drill_id" INTEGER,
    "verify_date" DATETIME NOT NULL,
    "verify_type" TEXT NOT NULL,
    "confirm_time" INTEGER,
    "response_time" INTEGER,
    "evacuation_first" BOOLEAN NOT NULL DEFAULT false,
    "passed" BOOLEAN NOT NULL DEFAULT false,
    "fail_reason" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "management_module" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "module_code" TEXT NOT NULL,
    "module_name" TEXT NOT NULL,
    "weight" REAL NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "regulation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reg_code" TEXT NOT NULL,
    "reg_name" TEXT NOT NULL,
    "module_id" INTEGER NOT NULL,
    "clause_count" INTEGER,
    "current_version" TEXT NOT NULL DEFAULT '1.0',
    "effective_date" DATETIME,
    "status" TEXT NOT NULL DEFAULT '生效',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "regulation_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "management_module" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "procedure" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reg_id" INTEGER NOT NULL,
    "proc_code" TEXT NOT NULL,
    "proc_name" TEXT NOT NULL,
    "proc_type" TEXT,
    "applicable_standard" TEXT,
    "current_version" TEXT NOT NULL DEFAULT '1.0',
    "effective_date" DATETIME,
    "status" TEXT NOT NULL DEFAULT '生效',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "procedure_reg_id_fkey" FOREIGN KEY ("reg_id") REFERENCES "regulation" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "record" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "proc_id" INTEGER NOT NULL,
    "rec_code" TEXT NOT NULL,
    "rec_name" TEXT NOT NULL,
    "applicable_standard" TEXT,
    "review_dept_id" INTEGER,
    "current_version" TEXT NOT NULL DEFAULT '1.0',
    "status" TEXT NOT NULL DEFAULT '生效',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "record_proc_id_fkey" FOREIGN KEY ("proc_id") REFERENCES "procedure" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "version_control" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "doc_type" TEXT NOT NULL,
    "doc_id" INTEGER NOT NULL,
    "version_no" TEXT NOT NULL,
    "change_desc" TEXT,
    "effective_date" DATETIME NOT NULL,
    "is_current" BOOLEAN NOT NULL DEFAULT false,
    "operator" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "clause_position" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clause_no" INTEGER NOT NULL,
    "clause_text" TEXT NOT NULL,
    "position_id" INTEGER,
    "record_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "clause_position_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "position" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "culture_index" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "year_month" TEXT NOT NULL,
    "active_report_rate" REAL NOT NULL DEFAULT 0,
    "non_sec_self_check_rate" REAL NOT NULL DEFAULT 0,
    "violation_decline_rate" REAL NOT NULL DEFAULT 0,
    "composite_index" REAL NOT NULL DEFAULT 0,
    "trend" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "culture_index_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "key_area" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "area_code" TEXT NOT NULL,
    "area_name" TEXT NOT NULL,
    "fire_risk_level" TEXT NOT NULL,
    "responsible_dept_id" INTEGER NOT NULL,
    "mgmt_req_proc_id" INTEGER NOT NULL,
    "patrol_proc_id" INTEGER NOT NULL,
    "emergency_proc_id" INTEGER,
    "three_in_one_complete" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "key_area_responsible_dept_id_fkey" FOREIGN KEY ("responsible_dept_id") REFERENCES "department" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "daily_patrol_item" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key_area_id" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "standard" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "daily_patrol_item_key_area_id_fkey" FOREIGN KEY ("key_area_id") REFERENCES "key_area" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "daily_patrol_record" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "patrol_date" DATETIME NOT NULL,
    "item_id" INTEGER NOT NULL,
    "result" TEXT NOT NULL,
    "hazard_desc" TEXT,
    "patrol_person" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "daily_patrol_record_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "daily_patrol_item" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "monthly_check_item" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "target_type" TEXT NOT NULL,
    "target_id" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "standard" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "monthly_inspection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "year_month" TEXT NOT NULL,
    "check_item_id" INTEGER NOT NULL,
    "result" TEXT NOT NULL,
    "hazard_desc" TEXT,
    "rectify_measure" TEXT,
    "rectify_status" TEXT DEFAULT '待整改',
    "rectify_deadline" DATETIME,
    "inspector" TEXT,
    "inspect_date" DATETIME,
    "reviewer" TEXT,
    "review_date" DATETIME,
    "closer" TEXT,
    "close_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "monthly_inspection_check_item_id_fkey" FOREIGN KEY ("check_item_id") REFERENCES "monthly_check_item" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "monthly_summary" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "year_month" TEXT NOT NULL,
    "total_items" INTEGER NOT NULL DEFAULT 0,
    "pass_items" INTEGER NOT NULL DEFAULT 0,
    "fail_items" INTEGER NOT NULL DEFAULT 0,
    "rectified_items" INTEGER NOT NULL DEFAULT 0,
    "rectifying_items" INTEGER NOT NULL DEFAULT 0,
    "pass_rate" REAL NOT NULL DEFAULT 0,
    "rectify_rate" REAL NOT NULL DEFAULT 0,
    "maintenance_rate" REAL NOT NULL DEFAULT 0,
    "patrol_rate" REAL NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "annual_assessment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "assess_year" TEXT NOT NULL,
    "module_id" INTEGER NOT NULL,
    "module_score" REAL NOT NULL DEFAULT 0,
    "module_weight" REAL NOT NULL DEFAULT 0,
    "weighted_score" REAL NOT NULL DEFAULT 0,
    "total_score" REAL NOT NULL DEFAULT 0,
    "rating" TEXT,
    "status" TEXT NOT NULL DEFAULT '草稿',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "annual_assessment_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "management_module" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "assessment_regulation_item" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "assessment_id" INTEGER NOT NULL,
    "regulation_id" INTEGER NOT NULL,
    "full_score" REAL NOT NULL DEFAULT 0,
    "score" REAL NOT NULL DEFAULT 0,
    "eval_method" TEXT,
    "eval_record" TEXT,
    "remarks" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "assessment_regulation_item_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "annual_assessment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "assessment_regulation_item_regulation_id_fkey" FOREIGN KEY ("regulation_id") REFERENCES "regulation" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "training_record" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "personnel_id" INTEGER,
    "topic" TEXT NOT NULL,
    "type" TEXT,
    "train_date" DATETIME NOT NULL,
    "duration" REAL,
    "content" TEXT,
    "result" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "training_record_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "training_record_personnel_id_fkey" FOREIGN KEY ("personnel_id") REFERENCES "personnel" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "drill_record" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "drill_name" TEXT NOT NULL,
    "drill_type" TEXT,
    "drill_date" DATETIME NOT NULL,
    "participants" TEXT,
    "content" TEXT,
    "eval_result" TEXT,
    "improvement" TEXT,
    "emergency_verify_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "drill_record_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "fire_inspection" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "inspect_org" TEXT NOT NULL,
    "inspect_date" DATETIME NOT NULL,
    "result" TEXT NOT NULL,
    "issues" TEXT,
    "rectify_deadline" DATETIME,
    "rectify_result" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "fire_inspection_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "archive_file" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "volume_type" TEXT NOT NULL,
    "archive_no" TEXT NOT NULL,
    "archive_name" TEXT NOT NULL,
    "file_name" TEXT,
    "file_path" TEXT,
    "file_type" TEXT,
    "file_size" INTEGER,
    "upload_date" DATETIME,
    "description" TEXT,
    "archive_date" DATETIME,
    "archived_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "archive_file_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "four_capability_eval" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "unit_id" INTEGER NOT NULL,
    "eval_date" DATETIME NOT NULL,
    "cap1_score" REAL NOT NULL DEFAULT 0,
    "cap2_score" REAL NOT NULL DEFAULT 0,
    "cap3_score" REAL NOT NULL DEFAULT 0,
    "cap4_score" REAL NOT NULL DEFAULT 0,
    "total_score" REAL NOT NULL DEFAULT 0,
    "eval_result" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "four_capability_eval_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "unit_info" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "capability_eval" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "personnel_id" INTEGER NOT NULL,
    "eval_date" DATETIME NOT NULL,
    "eval_type" TEXT NOT NULL,
    "cap1_score" REAL NOT NULL DEFAULT 0,
    "cap2_score" REAL NOT NULL DEFAULT 0,
    "cap3_score" REAL NOT NULL DEFAULT 0,
    "cap4_score" REAL NOT NULL DEFAULT 0,
    "position_skill_score" REAL NOT NULL DEFAULT 0,
    "position_skill_desc" TEXT,
    "total_score" REAL NOT NULL DEFAULT 0,
    "eval_result" TEXT,
    "deficiency" TEXT,
    "improvement_plan" TEXT,
    "next_eval_date" DATETIME,
    "evaluator" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "capability_eval_personnel_id_fkey" FOREIGN KEY ("personnel_id") REFERENCES "personnel" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "department_dept_code_key" ON "department"("dept_code");

-- CreateIndex
CREATE UNIQUE INDEX "management_module_module_code_key" ON "management_module"("module_code");

-- CreateIndex
CREATE UNIQUE INDEX "regulation_reg_code_key" ON "regulation"("reg_code");

-- CreateIndex
CREATE UNIQUE INDEX "procedure_proc_code_key" ON "procedure"("proc_code");

-- CreateIndex
CREATE UNIQUE INDEX "record_rec_code_key" ON "record"("rec_code");

-- CreateIndex
CREATE UNIQUE INDEX "key_area_area_code_key" ON "key_area"("area_code");

-- CreateIndex
CREATE UNIQUE INDEX "monthly_summary_year_month_key" ON "monthly_summary"("year_month");
