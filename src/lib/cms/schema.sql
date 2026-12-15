CREATE TABLE IF NOT EXISTS categories (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL
);
INSERT OR IGNORE INTO categories VALUES
 (1,'ข่าววิชาการ'),(7,'ข่าววิจัย'),(8,'ข่าวประชาสัมพันธ์'),(9,'ข่าวกิจกรรม'),
 (10,'ข่าวจัดซื้อจัดจ้าง'),(11,'ข่าวรับสมัครงาน'),(15,'สื่อเผยแพร่');
CREATE TABLE IF NOT EXISTS articles (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 category INTEGER NOT NULL REFERENCES categories(id),
 title TEXT NOT NULL, body TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('draft','published','archived')),
 published TEXT, updated TEXT NOT NULL,
 image BLOB, alt TEXT NOT NULL DEFAULT '',
 revision INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS articles_status ON articles(state,published DESC);
CREATE TABLE IF NOT EXISTS article_categories (
 article INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
 category INTEGER NOT NULL REFERENCES categories(id),
 PRIMARY KEY(article,category)
);
CREATE INDEX IF NOT EXISTS category_articles ON article_categories(category,article);
CREATE TABLE IF NOT EXISTS content (
 section TEXT NOT NULL, code TEXT NOT NULL,
 payload TEXT NOT NULL CHECK(json_valid(payload)),
 revision INTEGER NOT NULL DEFAULT 1,
 PRIMARY KEY(section,code)
);
CREATE TABLE IF NOT EXISTS portraits (
 code TEXT PRIMARY KEY, version INTEGER NOT NULL, image BLOB NOT NULL
);
CREATE TABLE IF NOT EXISTS facebook_images (
 code TEXT PRIMARY KEY, image BLOB NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 digest TEXT PRIMARY KEY, expires INTEGER NOT NULL, owner TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS audit (
 id INTEGER PRIMARY KEY, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 action TEXT NOT NULL, target TEXT NOT NULL
);
