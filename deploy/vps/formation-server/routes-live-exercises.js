/**
 * Exercices lives — consignes coach + rendus élèves (screens / PDF).
 *
 *   GET    /api/live-exercises
 *   POST   /api/live-exercises                 (admin)
 *   GET    /api/live-exercises/:id
 *   PUT    /api/live-exercises/:id             (admin)
 *   DELETE /api/live-exercises/:id             (admin)
 *   GET    /api/live-exercises/:id/mine
 *   PUT    /api/live-exercises/:id/mine
 *   POST   /api/live-exercises/:id/mine/files
 *   DELETE /api/live-exercises/:id/mine/files/:fileId
 *   GET    /api/live-exercises/:id/media/:emailSlug/:fileName
 *   GET    /api/live-exercises/:id/submissions (admin)
 *   GET    /api/live-exercises/:id/submissions/:emailSlug (admin)
 */
"use strict";

const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const MAX_FILE_BYTES = 8 * 1024 * 1024;
/** Plus de 50 fichiers par rendu élève. */
const MAX_FILES_PER_SUBMISSION = 80;
const ALLOWED_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function parseAdminEmails() {
  const raw = String(process.env.FORGE_ADMIN_EMAILS || process.env.ADMIN_EMAILS || "").trim();
  if (!raw) return [];
  return raw
    .split(/[,;\s]+/)
    .map(normalizeEmail)
    .filter(Boolean);
}

function isAdminEmail(email) {
  const admins = parseAdminEmails();
  if (!admins.length) return false;
  return admins.includes(normalizeEmail(email));
}

function sessionEmail(req) {
  return normalizeEmail(req.session?.user?.email || req.user?.email || "");
}

function isSessionAdmin(req) {
  const u = req.session?.user || req.user || {};
  if (u.isAdmin === true || u.admin === true || u.role === "admin") return true;
  return isAdminEmail(sessionEmail(req));
}

function isSubscribed(req) {
  const u = req.session?.user || req.user || {};
  if (u.subscribed === true || u.subscribed === 1 || u.subscribed === "true") return true;
  const plan = String(u.plan || "").toLowerCase();
  return plan === "premium" || plan === "subscribed";
}

function clip(s, max) {
  return String(s || "").trim().slice(0, max);
}

function newId(prefix) {
  return prefix + crypto.randomBytes(8).toString("hex");
}

function emailSlug(email) {
  return normalizeEmail(email).replace(/[^a-z0-9@._+-]/g, "_");
}

function isValidExerciseId(id) {
  return typeof id === "string" && /^lex_[a-f0-9]{16}$/i.test(id);
}

module.exports = function createLiveExercisesRouter({ dataDir, requireAuth }) {
  if (typeof requireAuth !== "function") {
    throw new Error("createLiveExercisesRouter: requireAuth requis");
  }

  const rootDir = path.join(dataDir, "live-exercises");
  const assignDir = path.join(rootDir, "assignments");
  const subRoot = path.join(rootDir, "submissions");
  fs.mkdirSync(assignDir, { recursive: true });
  fs.mkdirSync(subRoot, { recursive: true });

  function assignmentPath(id) {
    return path.join(assignDir, id + ".json");
  }

  function readAssignment(id) {
    try {
      const raw = JSON.parse(fs.readFileSync(assignmentPath(id), "utf8"));
      return {
        id: raw.id || id,
        title: clip(raw.title, 200),
        body: clip(raw.body, 20000),
        liveLabel: clip(raw.liveLabel, 120),
        moduleId: clip(raw.moduleId, 60),
        status: raw.status === "draft" ? "draft" : "published",
        createdAt: raw.createdAt || null,
        updatedAt: raw.updatedAt || null,
        createdBy: normalizeEmail(raw.createdBy || ""),
      };
    } catch (_) {
      return null;
    }
  }

  function writeAssignment(ex) {
    fs.writeFileSync(assignmentPath(ex.id), JSON.stringify(ex, null, 2), "utf8");
  }

  function listAssignments({ includeDrafts }) {
    const items = [];
    try {
      for (const f of fs.readdirSync(assignDir).filter((n) => n.endsWith(".json"))) {
        const id = f.replace(/\.json$/, "");
        const ex = readAssignment(id);
        if (!ex) continue;
        if (!includeDrafts && ex.status !== "published") continue;
        items.push(ex);
      }
    } catch (_) {}
    items.sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || "")));
    return items;
  }

  function submissionDir(exerciseId, email) {
    const dir = path.join(subRoot, exerciseId, emailSlug(email));
    fs.mkdirSync(path.join(dir, "media"), { recursive: true });
    return dir;
  }

  function submissionPath(exerciseId, email) {
    return path.join(submissionDir(exerciseId, email), "submission.json");
  }

  function readSubmission(exerciseId, email) {
    const normalized = normalizeEmail(email);
    try {
      const p = submissionPath(exerciseId, email);
      if (!fs.existsSync(p)) {
        return {
          exerciseId,
          email: normalized,
          emailSlug: emailSlug(normalized),
          notes: "",
          files: [],
          updatedAt: null,
        };
      }
      const raw = JSON.parse(fs.readFileSync(p, "utf8"));
      const owner = normalizeEmail(raw.email || email);
      return {
        exerciseId,
        email: owner,
        emailSlug: emailSlug(owner),
        notes: clip(raw.notes, 20000),
        files: Array.isArray(raw.files) ? raw.files.slice(0, MAX_FILES_PER_SUBMISSION) : [],
        updatedAt: raw.updatedAt || null,
      };
    } catch (_) {
      return {
        exerciseId,
        email: normalized,
        emailSlug: emailSlug(normalized),
        notes: "",
        files: [],
        updatedAt: null,
      };
    }
  }

  function writeSubmission(exerciseId, email, sub) {
    const dir = submissionDir(exerciseId, email);
    const payload = {
      exerciseId,
      email: normalizeEmail(email),
      notes: clip(sub.notes, 20000),
      files: Array.isArray(sub.files) ? sub.files.slice(0, MAX_FILES_PER_SUBMISSION) : [],
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(path.join(dir, "submission.json"), JSON.stringify(payload, null, 2), "utf8");
    return payload;
  }

  function countSubmissions(exerciseId) {
    const dir = path.join(subRoot, exerciseId);
    try {
      return fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .filter((d) => fs.existsSync(path.join(dir, d.name, "submission.json"))).length;
    } catch (_) {
      return 0;
    }
  }

  function requirePremiumOrAdmin(req, res) {
    const email = sessionEmail(req);
    if (!email) {
      res.status(401).json({ error: "Non authentifié" });
      return null;
    }
    if (!isSessionAdmin(req) && !isSubscribed(req)) {
      res.status(403).json({ error: "Premium requis" });
      return null;
    }
    return email;
  }

  const router = express.Router();
  router.use(express.json({ limit: "12mb" }));

  // Health hors :id — diagnostique mount sans session
  router.get("/api/live-exercises-health", (_req, res) => {
    res.json({ ok: true, service: "live-exercises", maxFiles: MAX_FILES_PER_SUBMISSION });
  });

  router.get("/api/live-exercises", requireAuth, (req, res) => {
    const email = requirePremiumOrAdmin(req, res);
    if (!email) return;
    const admin = isSessionAdmin(req);
    const items = listAssignments({ includeDrafts: admin }).map((ex) => ({
      ...ex,
      submissionCount: admin ? countSubmissions(ex.id) : undefined,
      mineUpdatedAt: readSubmission(ex.id, email).updatedAt,
      mineFileCount: readSubmission(ex.id, email).files.length,
    }));
    return res.json({
      items,
      isAdmin: admin,
      limits: { maxFiles: MAX_FILES_PER_SUBMISSION, maxBytes: MAX_FILE_BYTES },
    });
  });

  router.post("/api/live-exercises", requireAuth, (req, res) => {
    const email = sessionEmail(req);
    if (!isSessionAdmin(req)) return res.status(403).json({ error: "Admin uniquement" });
    const title = clip(req.body?.title, 200);
    const body = clip(req.body?.body, 20000);
    if (!title || !body) return res.status(400).json({ error: "Titre et consignes requis" });
    const now = new Date().toISOString();
    const ex = {
      id: newId("lex_"),
      title,
      body,
      liveLabel: clip(req.body?.liveLabel, 120),
      moduleId: clip(req.body?.moduleId, 60),
      status: req.body?.status === "draft" ? "draft" : "published",
      createdAt: now,
      updatedAt: now,
      createdBy: email,
    };
    writeAssignment(ex);
    return res.status(201).json({ exercise: ex });
  });

  router.get("/api/live-exercises/:id", requireAuth, (req, res) => {
    const email = requirePremiumOrAdmin(req, res);
    if (!email) return;
    const id = String(req.params.id || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const ex = readAssignment(id);
    if (!ex) return res.status(404).json({ error: "Exercice introuvable" });
    const admin = isSessionAdmin(req);
    if (ex.status !== "published" && !admin) {
      return res.status(404).json({ error: "Exercice introuvable" });
    }
    return res.json({
      exercise: ex,
      submission: readSubmission(id, email),
      isAdmin: admin,
      limits: { maxFiles: MAX_FILES_PER_SUBMISSION, maxBytes: MAX_FILE_BYTES },
    });
  });

  router.put("/api/live-exercises/:id", requireAuth, (req, res) => {
    const email = sessionEmail(req);
    if (!isSessionAdmin(req)) return res.status(403).json({ error: "Admin uniquement" });
    const id = String(req.params.id || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const prev = readAssignment(id);
    if (!prev) return res.status(404).json({ error: "Exercice introuvable" });
    const title = clip(req.body?.title != null ? req.body.title : prev.title, 200);
    const body = clip(req.body?.body != null ? req.body.body : prev.body, 20000);
    if (!title || !body) return res.status(400).json({ error: "Titre et consignes requis" });
    const next = {
      ...prev,
      title,
      body,
      liveLabel: clip(
        req.body?.liveLabel != null ? req.body.liveLabel : prev.liveLabel,
        120
      ),
      moduleId: clip(req.body?.moduleId != null ? req.body.moduleId : prev.moduleId, 60),
      status:
        req.body?.status === "draft"
          ? "draft"
          : req.body?.status === "published"
            ? "published"
            : prev.status,
      updatedAt: new Date().toISOString(),
    };
    writeAssignment(next);
    return res.json({ exercise: next });
  });

  router.delete("/api/live-exercises/:id", requireAuth, (req, res) => {
    const email = sessionEmail(req);
    if (!isSessionAdmin(req)) return res.status(403).json({ error: "Admin uniquement" });
    const id = String(req.params.id || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const p = assignmentPath(id);
    if (!fs.existsSync(p)) return res.status(404).json({ error: "Exercice introuvable" });
    try {
      fs.unlinkSync(p);
    } catch (_) {}
    return res.json({ ok: true, id });
  });

  router.get("/api/live-exercises/:id/mine", requireAuth, (req, res) => {
    const email = requirePremiumOrAdmin(req, res);
    if (!email) return;
    const id = String(req.params.id || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const ex = readAssignment(id);
    if (!ex || (ex.status !== "published" && !isSessionAdmin(req))) {
      return res.status(404).json({ error: "Exercice introuvable" });
    }
    return res.json({ submission: readSubmission(id, email) });
  });

  router.put("/api/live-exercises/:id/mine", requireAuth, (req, res) => {
    const email = requirePremiumOrAdmin(req, res);
    if (!email) return;
    const id = String(req.params.id || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const ex = readAssignment(id);
    if (!ex || (ex.status !== "published" && !isSessionAdmin(req))) {
      return res.status(404).json({ error: "Exercice introuvable" });
    }
    const prev = readSubmission(id, email);
    const next = writeSubmission(id, email, {
      notes: clip(req.body?.notes, 20000),
      files: prev.files,
    });
    return res.json({ submission: next });
  });

  router.post("/api/live-exercises/:id/mine/files", requireAuth, (req, res) => {
    const email = requirePremiumOrAdmin(req, res);
    if (!email) return;
    const id = String(req.params.id || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const ex = readAssignment(id);
    if (!ex || (ex.status !== "published" && !isSessionAdmin(req))) {
      return res.status(404).json({ error: "Exercice introuvable" });
    }

    const dataUrl = String(req.body?.dataUrl || "");
    const m = dataUrl.match(
      /^data:(image\/(?:jpeg|png|webp|gif)|application\/pdf);base64,([A-Za-z0-9+/=\s]+)$/
    );
    if (!m) {
      return res.status(400).json({ error: "Fichier invalide (jpeg/png/webp/gif/pdf)" });
    }
    const mime = m[1];
    const ext = ALLOWED_MIME[mime];
    if (!ext) return res.status(400).json({ error: "Type non supporté" });
    let buf;
    try {
      buf = Buffer.from(m[2].replace(/\s+/g, ""), "base64");
    } catch (_) {
      return res.status(400).json({ error: "Décodage échoué" });
    }
    if (!buf.length || buf.length > MAX_FILE_BYTES) {
      return res.status(400).json({ error: "Fichier trop lourd (max 8 Mo)" });
    }

    const prev = readSubmission(id, email);
    if ((prev.files || []).length >= MAX_FILES_PER_SUBMISSION) {
      return res.status(400).json({
        error: "Maximum " + MAX_FILES_PER_SUBMISSION + " fichiers par exercice",
      });
    }

    const fileId = newId("lxf_");
    const fileName = fileId + ext;
    const mediaDir = path.join(submissionDir(id, email), "media");
    fs.mkdirSync(mediaDir, { recursive: true });
    fs.writeFileSync(path.join(mediaDir, fileName), buf);

    const file = {
      id: fileId,
      file: fileName,
      mime,
      caption: clip(req.body?.caption, 300),
      originalName: clip(req.body?.originalName, 180),
      size: buf.length,
      createdAt: new Date().toISOString(),
    };
    prev.files = Array.isArray(prev.files) ? prev.files.slice() : [];
    prev.files.push(file);
    const next = writeSubmission(id, email, prev);
    return res.status(201).json({ file, submission: next });
  });

  router.delete("/api/live-exercises/:id/mine/files/:fileId", requireAuth, (req, res) => {
    const email = requirePremiumOrAdmin(req, res);
    if (!email) return;
    const id = String(req.params.id || "");
    const fileId = String(req.params.fileId || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const prev = readSubmission(id, email);
    const hit = (prev.files || []).find((f) => f.id === fileId);
    if (!hit) return res.status(404).json({ error: "Fichier introuvable" });
    prev.files = prev.files.filter((f) => f.id !== fileId);
    const next = writeSubmission(id, email, prev);
    try {
      fs.unlinkSync(path.join(submissionDir(id, email), "media", hit.file));
    } catch (_) {}
    return res.json({ submission: next });
  });

  router.get("/api/live-exercises/:id/media/:emailSlug/:fileName", requireAuth, (req, res) => {
    const email = sessionEmail(req);
    if (!email) return res.status(401).json({ error: "Non authentifié" });
    const id = String(req.params.id || "");
    const slug = String(req.params.emailSlug || "").replace(/[^a-z0-9@._+-]/gi, "");
    const fileName = path.basename(String(req.params.fileName || ""));
    if (!isValidExerciseId(id) || !slug || !fileName || fileName.includes("..")) {
      return res.status(400).json({ error: "Requête invalide" });
    }
    const admin = isSessionAdmin(req);
    const mySlug = emailSlug(email);
    if (!admin && slug !== mySlug) return res.status(403).json({ error: "Interdit" });

    const ownerDir = path.join(subRoot, id, slug);
    const metaPath = path.join(ownerDir, "submission.json");
    if (!fs.existsSync(metaPath)) return res.status(404).json({ error: "Rendu introuvable" });
    let sub;
    try {
      sub = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    } catch (_) {
      return res.status(404).json({ error: "Rendu invalide" });
    }
    if (!(sub.files || []).some((f) => f.file === fileName)) {
      return res.status(404).json({ error: "Fichier inconnu" });
    }
    const full = path.join(ownerDir, "media", fileName);
    if (!fs.existsSync(full)) return res.status(404).json({ error: "Manquant" });
    return res.sendFile(full);
  });

  router.get("/api/live-exercises/:id/submissions", requireAuth, (req, res) => {
    const email = sessionEmail(req);
    if (!isSessionAdmin(req)) return res.status(403).json({ error: "Admin uniquement" });
    const id = String(req.params.id || "");
    if (!isValidExerciseId(id)) return res.status(400).json({ error: "id invalide" });
    const ex = readAssignment(id);
    if (!ex) return res.status(404).json({ error: "Exercice introuvable" });
    const items = [];
    const dir = path.join(subRoot, id);
    try {
      for (const d of fs.readdirSync(dir, { withFileTypes: true }).filter((x) => x.isDirectory())) {
        try {
          const raw = JSON.parse(
            fs.readFileSync(path.join(dir, d.name, "submission.json"), "utf8")
          );
          const notes = clip(raw.notes, 20000);
          const files = Array.isArray(raw.files) ? raw.files : [];
          if (!notes && !files.length) continue;
          items.push({
            email: normalizeEmail(raw.email) || d.name,
            emailSlug: d.name,
            notesPreview: notes.slice(0, 280),
            notesLen: notes.length,
            fileCount: files.length,
            updatedAt: raw.updatedAt || null,
          });
        } catch (_) {}
      }
    } catch (_) {}
    items.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
    return res.json({ exercise: ex, items, isAdmin: true });
  });

  router.get("/api/live-exercises/:id/submissions/:emailSlug", requireAuth, (req, res) => {
    const email = sessionEmail(req);
    if (!isSessionAdmin(req)) return res.status(403).json({ error: "Admin uniquement" });
    const id = String(req.params.id || "");
    const slug = String(req.params.emailSlug || "").replace(/[^a-z0-9@._+-]/gi, "");
    if (!isValidExerciseId(id) || !slug) return res.status(400).json({ error: "Paramètres invalides" });
    const ex = readAssignment(id);
    if (!ex) return res.status(404).json({ error: "Exercice introuvable" });
    const metaPath = path.join(subRoot, id, slug, "submission.json");
    if (!fs.existsSync(metaPath)) return res.status(404).json({ error: "Rendu introuvable" });
    const raw = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    const owner = normalizeEmail(raw.email || slug);
    const submission = readSubmission(id, owner);
    submission.emailSlug = slug;
    return res.json({ exercise: ex, submission, isAdmin: true });
  });

  return router;
};

module.exports._test = {
  MAX_FILES_PER_SUBMISSION,
  MAX_FILE_BYTES,
  ALLOWED_MIME,
  isValidExerciseId,
  emailSlug,
};
