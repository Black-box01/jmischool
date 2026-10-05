(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/api/auditLog.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Audit trail helper — fire-and-forget inserts into jmis_auditlogs.
// NEVER throws into user flows: audit failures must not break the app.
// Developer accounts are intentionally NOT tracked.
__turbopack_context__.s([
    "DEV_EMAILS_EXCLUDED",
    ()=>DEV_EMAILS_EXCLUDED,
    "logAction",
    ()=>logAction
]);
const DEV_EMAILS_EXCLUDED = [
    'blackboxinfo01@gmail.com',
    'rhemaexpertsolutions@gmail.com'
];
function logAction(supabase, { email, role, action, targetTable, recordId, details }) {
    try {
        if (!email || DEV_EMAILS_EXCLUDED.includes(email.toLowerCase()) || email === 'Unknown User') return;
        // Fire-and-forget — do not await in UI paths
        supabase.from('jmis_auditlogs').insert([
            {
                email,
                role: role || '',
                action,
                target_table: targetTable || '',
                record_id: recordId != null ? String(recordId) : '',
                details: details || {}
            }
        ]).then(({ error })=>{
            if (error) console.warn('[audit] failed to log:', error.message);
        }).catch((e)=>console.warn('[audit] unexpected error:', e));
    } catch (e) {
        console.warn('[audit] logAction error:', e);
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/subjectUtils.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ABBREVIATION_TO_FULL",
    ()=>ABBREVIATION_TO_FULL,
    "GRADE_REMARKS",
    ()=>GRADE_REMARKS,
    "STANDARD_REMARKS",
    ()=>STANDARD_REMARKS,
    "SUBJECT_ABBREVIATIONS",
    ()=>SUBJECT_ABBREVIATIONS,
    "abbreviateSubject",
    ()=>abbreviateSubject,
    "expandSubjectAbbreviation",
    ()=>expandSubjectAbbreviation,
    "getStandardRemarks",
    ()=>getStandardRemarks,
    "isStandardRemark",
    ()=>isStandardRemark,
    "normalizeSubjectName",
    ()=>normalizeSubjectName,
    "schoolSubjects",
    ()=>schoolSubjects,
    "subjectsForClass",
    ()=>subjectsForClass
]);
// Utility functions for subject abbreviations and standardized remarks
// Subject abbreviation mapping
const SUBJECT_ABBREVIATIONS = {
    'Physical and Health Education': 'P H E',
    'Information & Communication Technology': 'ICT',
    'Cultural and creative arts': 'C C A',
    'Christian Religious Knowledge': 'C R S',
    'Basic Science': 'Basic Science',
    'English Studies': 'English Studies',
    'Mathematics': 'Mathematics',
    'Social Studies': 'Social Studies',
    'Fine Art': 'Fine Art',
    'French': 'French',
    'Business Studies': 'Business Studies',
    'Home Economics': 'Home Economics',
    'Agricultural Science': 'Agric Science',
    'Literature': 'Literature',
    'Government': 'Government',
    'Commerce': 'Commerce',
    'Economics': 'Economics',
    'Geography': 'Geography',
    'History': 'H I S',
    'Accounting': 'Accounting',
    'Further Mathematics': 'Further Math',
    'Chemistry': 'Chemistry',
    'Physics': 'Physics',
    'Biology': 'Biology'
};
// Reverse mapping for expanding abbreviations back to full names
const ABBREVIATION_TO_FULL = Object.fromEntries(_c1 = Object.entries(SUBJECT_ABBREVIATIONS).map(_c = ([full, abbr])=>[
        abbr,
        full
    ]));
_c2 = ABBREVIATION_TO_FULL;
function abbreviateSubject(subjectName) {
    // First check if it's already an abbreviation
    if (ABBREVIATION_TO_FULL[subjectName]) {
        return subjectName; // Already abbreviated
    }
    // Check if we have a direct mapping
    if (SUBJECT_ABBREVIATIONS[subjectName]) {
        return SUBJECT_ABBREVIATIONS[subjectName];
    }
    // For compound subjects like "English Language & Literature"
    // Try to find partial matches
    for (const [full, abbr] of Object.entries(SUBJECT_ABBREVIATIONS)){
        if (subjectName.includes(full)) {
            return abbr;
        }
    }
    // If no mapping found, return original name
    return subjectName;
}
function expandSubjectAbbreviation(abbr) {
    return ABBREVIATION_TO_FULL[abbr] || abbr;
}
const STANDARD_REMARKS = [
    'Excellent',
    'Very good',
    'Good',
    'Fair',
    'Poor',
    'Outstanding',
    'Satisfactory',
    'More effort',
    'Great effort',
    'Needs improvement',
    'Satisfactory progress',
    'Outstanding performance'
];
const GRADE_REMARKS = {
    'A+': [
        'Excellent',
        'Outstanding',
        'Exceptional'
    ],
    'A': [
        'Very good',
        'Outstanding',
        'Superior'
    ],
    'B+': [
        'Good',
        'Satisfactory',
        'Above average'
    ],
    'B': [
        'Good',
        'Satisfactory',
        'Competent'
    ],
    'C+': [
        'Fair',
        'Average',
        'Acceptable'
    ],
    'C': [
        'Fair',
        'Average',
        'Basic'
    ],
    'D': [
        'Poor',
        'Below average',
        'Needs improvement'
    ],
    'E': [
        'Poor',
        'Unsatisfactory',
        'Requires more effort'
    ]
};
function getStandardRemarks(grade) {
    return GRADE_REMARKS[grade] || [
        'Needs improvement'
    ];
}
function isStandardRemark(remark) {
    return STANDARD_REMARKS.includes(remark);
}
// Subject normalization mapping (handles common variations and abbreviations)
const SUBJECT_NORMALIZATION_MAP = {
    // Cultural and Creative Arts
    'c c a': 'Cultural and creative arts',
    'cca': 'Cultural and creative arts',
    'cultural & creative arts': 'Cultural and creative arts',
    'cultural and creative art': 'Cultural and creative arts',
    // Christian Religious Knowledge
    'c r k': 'Christian Religious Knowledge',
    'crk': 'Christian Religious Knowledge',
    'c r s': 'Christian Religious Knowledge',
    'crs': 'Christian Religious Knowledge',
    'christian religious studies': 'Christian Religious Knowledge',
    'christain religious studies': 'Christian Religious Knowledge',
    // Physical and Health Education
    'p h e': 'Physical and Health Education',
    'phe': 'Physical and Health Education',
    'physical & health education': 'Physical and Health Education',
    // Information & Communication Technology
    'i c t': 'Information & Communication Technology',
    'ict': 'Information & Communication Technology',
    'information and computer technology': 'Information & Communication Technology',
    'information & computer technology': 'Information & Communication Technology',
    'information and communication technology': 'Information & Communication Technology',
    'information & communication technology': 'Information & Communication Technology',
    'unformation & computer technology': 'Information & Communication Technology',
    'unformation and computer technology': 'Information & Communication Technology',
    // English / English Language variations
    'englishlanguage': 'English',
    'english language': 'English',
    'englishstudies': 'English Studies',
    'english studies': 'English Studies',
    // Pre-Vocational Studies
    'p v s': 'Pre-Vocational',
    'pvs': 'Pre-Vocational',
    'pre vocational': 'Pre-Vocational',
    // P. S. H. E variations
    'p. s. h. e': 'P. S. H. E',
    'p s h e': 'P. S. H. E',
    'pshe': 'P. S. H. E',
    'p.s.h.e': 'P. S. H. E',
    // History variations
    'h i s': 'History',
    'his': 'History',
    'h.i.s': 'History',
    // Others
    'maths': 'Numeracy'
};
function normalizeSubjectName(subjectName) {
    if (!subjectName) return subjectName;
    const normalized = subjectName.toLowerCase().trim().replace(/\s+/g, ' ');
    // Direct check in normalization map
    if (SUBJECT_NORMALIZATION_MAP[normalized]) {
        return SUBJECT_NORMALIZATION_MAP[normalized];
    }
    // Check against abbreviations (reverse mapping)
    // We need to handle case insensitivity for ABBREVIATION_TO_FULL keys too
    const abbrEntry = Object.entries(ABBREVIATION_TO_FULL).find(([abbr])=>abbr.toLowerCase().replace(/\s+/g, '') === normalized.replace(/\s+/g, ''));
    if (abbrEntry) {
        return abbrEntry[1];
    }
    return subjectName;
}
;
const schoolSubjects = {
    creche: [
        "Literacy",
        "Numeracy",
        "General Subjects",
        "Pre-writing",
        "Christian Religious Knowledge",
        "Diction"
    ],
    "pre-nursery1": [
        "Literacy",
        "Numeracy",
        "General Subjects",
        "Pre-writing",
        "Christian Religious Knowledge",
        "Arts and Craft",
        "Diction"
    ],
    "pre-nursery2": [
        "Literacy",
        "Numeracy",
        "General Subjects",
        "Pre-writing",
        "Christian Religious Knowledge",
        "Arts and Craft",
        "Diction"
    ],
    nursery: [
        "Literacy",
        "Numeracy",
        "General Subjects",
        "Pre-writing",
        "Christian Religious Knowledge",
        "Arts and Craft",
        "Diction"
    ],
    year1: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Pre-Vocational",
        "Numeracy",
        "P. S. H. E",
        "Critical Thinking",
        "Literacy",
        "Diction",
        "Cultural and creative arts",
        "Geography",
        "Christian Religious Knowledge",
        "Music",
        "Handwriting"
    ],
    year2: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Pre-Vocational",
        "Numeracy",
        "P. S. H. E",
        "Critical Thinking",
        "Literacy",
        "Diction",
        "Cultural and creative arts",
        "Geography",
        "Christian Religious Knowledge",
        "Music",
        "Handwriting"
    ],
    year3: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Pre-Vocational",
        "Numeracy",
        "P. S. H. E",
        "Critical Thinking",
        "Literacy",
        "Diction",
        "Cultural and creative arts",
        "Geography",
        "Christian Religious Knowledge",
        "Music",
        "Handwriting"
    ],
    year4: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Pre-Vocational",
        "Numeracy",
        "P. S. H. E",
        "Critical Thinking",
        "Literacy",
        "Diction",
        "Cultural and creative arts",
        "Geography",
        "Christian Religious Knowledge",
        "Music",
        "Handwriting"
    ],
    year5: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Pre-Vocational",
        "Numeracy",
        "P. S. H. E",
        "Critical Thinking",
        "Literacy",
        "Diction",
        "Cultural and creative arts",
        "Geography",
        "Christian Religious Knowledge",
        "Music",
        "Handwriting"
    ],
    year6: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Pre-Vocational",
        "Numeracy",
        "P. S. H. E",
        "Critical Thinking",
        "Literacy",
        "Diction",
        "Cultural and creative arts",
        "Geography",
        "Christian Religious Knowledge",
        "Music",
        "Handwriting"
    ],
    year7: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Home Economics",
        "Basic Technology",
        "History",
        "Literature",
        "Diction",
        "Cultural and creative arts",
        "Biology",
        "Business Studies",
        "Christian Religious Knowledge",
        "Music",
        "Civic Education",
        "Social Studies",
        "Agriculture Studies",
        "Physics",
        "Chemistry",
        "Handwriting",
        "Mathematics",
        "English"
    ],
    year8: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Home Economics",
        "Basic Technology",
        "History",
        "Literature",
        "Diction",
        "Cultural and creative arts",
        "Biology",
        "Business Studies",
        "Christian Religious Knowledge",
        "Music",
        "Civic Education",
        "Social Studies",
        "Agriculture Studies",
        "Physics",
        "Chemistry",
        "Handwriting",
        "Mathematics",
        "English"
    ],
    year9: [
        "Basic Science",
        "Physical and Health Education",
        "Information & Communication Technology",
        "Home Economics",
        "Basic Technology",
        "History",
        "Literature",
        "Diction",
        "Cultural and creative arts",
        "Biology",
        "Business Studies",
        "Christian Religious Knowledge",
        "Music",
        "Civic Education",
        "Social Studies",
        "Agriculture Studies",
        "Physics",
        "Chemistry",
        "Handwriting",
        "Mathematics",
        "English"
    ]
};
// Senior secondary classes share the Year 9 subject set; kept as explicit keys
// so /year(\d+)/ lookups resolve for every class in CLASS_OPTIONS (Year 1-12).
schoolSubjects.year10 = schoolSubjects.year9;
schoolSubjects.year11 = schoolSubjects.year9;
schoolSubjects.year12 = schoolSubjects.year9;
function subjectsForClass(className) {
    const key = String(className || "").toLowerCase().replace(/\s+/g, "");
    if (!key) return [];
    if (key.includes("creche")) return schoolSubjects.creche || [];
    if (key.includes("prenursery") || key.includes("pre-nursery") || key.includes("nursery")) {
        return schoolSubjects.nursery || [];
    }
    const m = key.match(/year(\d+)/);
    if (m) return schoolSubjects[`year${Number(m[1])}`] || [];
    return [];
}
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "ABBREVIATION_TO_FULL$Object.fromEntries$Object.entries(SUBJECT_ABBREVIATIONS).map");
__turbopack_context__.k.register(_c1, "ABBREVIATION_TO_FULL$Object.fromEntries");
__turbopack_context__.k.register(_c2, "ABBREVIATION_TO_FULL");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/classOptions.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Canonical class list — single source of truth for every class selector in
// the admin app (matches Setting.jsx session-promotion order).
// Stored class values in Supabase are inconsistent ("YEAR 7", "nursery1",
// "Year 5"), so compare/filter through canonClass() instead of raw string
// equality against these labels.
__turbopack_context__.s([
    "CLASS_OPTIONS",
    ()=>CLASS_OPTIONS,
    "canonClass",
    ()=>canonClass,
    "canonicalizeClasses",
    ()=>canonicalizeClasses
]);
const CLASS_OPTIONS = [
    "Creche",
    "PreNursery1",
    "PreNursery2",
    "Nursery 1",
    "Nursery 2",
    "Year 1",
    "Year 2",
    "Year 3",
    "Year 4",
    "Year 5",
    "Year 6",
    "Year 7",
    "Year 8",
    "Year 9",
    "Year 10",
    "Year 11",
    "Year 12"
];
// "nursery1", "NURSERY 1", " Nursery-1 " all resolve to the canonical label.
// Values outside the canonical set (e.g. legacy "Daycare") are returned
// trimmed but unchanged.
const BY_KEY = new Map(CLASS_OPTIONS.map((c)=>[
        c.toLowerCase().replace(/[^a-z0-9]/g, ""),
        c
    ]));
function canonClass(value) {
    if (!value) return "";
    const s = String(value).trim();
    return BY_KEY.get(s.toLowerCase().replace(/[^a-z0-9]/g, "")) || s;
}
function canonicalizeClasses(values) {
    const rank = new Map(CLASS_OPTIONS.map((c, i)=>[
            c,
            i
        ]));
    const uniq = [
        ...new Set((values || []).map(canonClass).filter(Boolean))
    ];
    return uniq.sort((a, b)=>(rank.has(a) ? rank.get(a) : 999) - (rank.has(b) ? rank.get(b) : 999) || a.localeCompare(b));
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/staffAssignmentSync.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__,
    "syncStaffAssignments",
    ()=>syncStaffAssignments
]);
// staffAssignmentSync — reconcile a single staff member's class/subject
// assignments (jmis_staff_assignments) against a desired set, using the SAME
// row shape and semantics the dedicated /staff_assignments page (and the staff
// portal's scope engine) rely on:
//   assignment_type 'class_teacher'   → subject stored as null (owns the whole class)
//   assignment_type 'subject_teacher' → subject is the specific subject name
// Rows are keyed by a normalized signature so only the true adds/removes are
// written (a diff, never a wipe-and-recreate) and unrelated rows — e.g. other
// academic sessions — are left untouched.
//
// Best-effort: individual insert/delete failures are collected and returned so
// a hiccup on one row never rolls back an otherwise-good staff save.
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/classOptions.js [app-client] (ecmascript)");
;
// Subject names are stored inconsistently ("Mathematics" vs "maths"), so every
// comparison goes through this normalizer — same rule as StaffAssignments.jsx.
const normSub = (v)=>String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
// Canonical signature for one assignment row/class_teacher seat.
const keyOf = ({ assignment_type, class: cls, subject })=>assignment_type === "class_teacher" ? `CT|${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(cls)}` : `ST|${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(cls)}|${normSub(subject)}`;
// Is a stored row within the session scope the staff portal also honors?
// (no session set = legacy, always shown; otherwise must match the current one)
const inScope = (row, session)=>!row.academic_session || !session || row.academic_session === session;
async function syncStaffAssignments(supabase, { staffId, desired = [], session = "", email = "", logAction } = {}) {
    const errors = [];
    let added = 0;
    let removed = 0;
    if (!staffId) return {
        added,
        removed,
        errors: [
            "Missing staff id."
        ]
    };
    // Read only this staff's rows in the active session scope.
    let stored = [];
    try {
        const { data, error } = await supabase.from("jmis_staff_assignments").select("id, class, subject, assignment_type, academic_session").eq("staff_id", staffId);
        if (error) throw error;
        stored = (data || []).filter((r)=>inScope(r, session));
    } catch (e) {
        return {
            added,
            removed,
            errors: [
                `Could not load existing assignments: ${e.message || e}`
            ]
        };
    }
    const desiredKeyed = desired.map((d)=>({
            ...d,
            _key: keyOf(d)
        }));
    const desiredKeys = new Set(desiredKeyed.map((d)=>d._key));
    const storedKeys = new Map(stored.map((r)=>[
            keyOf(r),
            r
        ]));
    // Insert the pairs not yet stored.
    for (const d of desiredKeyed){
        if (storedKeys.has(d._key)) continue;
        const isForm = d.assignment_type === "class_teacher";
        const payload = {
            staff_id: staffId,
            class: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(d.class),
            subject: isForm ? null : d.subject,
            assignment_type: isForm ? "class_teacher" : "subject_teacher",
            academic_session: session || null
        };
        const { error } = await supabase.from("jmis_staff_assignments").insert([
            payload
        ]);
        if (error) {
            errors.push(`${isForm ? "Form teacher" : d.subject} · ${d.class}: ${error.message}`);
        } else {
            added++;
        }
    }
    // Delete stored rows no longer desired.
    for (const r of stored){
        if (desiredKeys.has(keyOf(r))) continue;
        const { error } = await supabase.from("jmis_staff_assignments").delete().eq("id", r.id);
        if (error) {
            errors.push(`Remove ${r.class}${r.subject ? ` · ${r.subject}` : ""}: ${error.message}`);
        } else {
            removed++;
        }
    }
    if ((added || removed) && typeof logAction === "function") {
        logAction(supabase, {
            email,
            role: "admin",
            action: "staff_assignment_sync",
            targetTable: "jmis_staff_assignments",
            recordId: staffId,
            details: {
                added,
                removed,
                session: session || null,
                changes: [
                    ...desiredKeyed.filter((d)=>!storedKeys.has(d._key)).map((d)=>`+ ${d.assignment_type === "class_teacher" ? "Form teacher" : d.subject} · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(d.class)}`),
                    ...stored.filter((r)=>!desiredKeys.has(keyOf(r))).map((r)=>`- ${r.assignment_type === "class_teacher" ? "Form teacher" : r.subject} · ${r.class}`)
                ]
            }
        });
    }
    return {
        added,
        removed,
        errors
    };
}
const __TURBOPACK__default__export__ = syncStaffAssignments;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/pages_components/StaffAccounts.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>StaffAccounts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
// StaffAccounts — admin provisioning of staff records + portal logins
// (requirement 10). Creating an account makes a Supabase auth user (via the
// service-role API route), shows the auto-generated default password, and
// stores the staff row with staff_no auto-filled by a DB trigger.
// Developers (super_admin) additionally get a Password column holding the
// password on record for every staff member, read from jmis_staff_credentials
// through /api/staff-credentials. That route enforces the developer check —
// the isDev test below only decides whether to ask for the list at all.
// Admins can also reset passwords and block/suspend/activate staff here;
// blocked staff are force-signed-out of the staff portal server-side.
// Only admins/developers may open this page (secretary and staff cannot).
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__ = __turbopack_context__.i("[project]/node_modules/react-bootstrap/esm/Modal.js [app-client] (ecmascript) <export default as Modal>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/supabaseClient.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-toastify/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-icons/ri/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$authUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/authUtils.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$api$2f$auditLog$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/api/auditLog.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$subjectUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/subjectUtils.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/classOptions.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$staffAssignmentSync$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/staffAssignmentSync.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
const ALL_SUBJECTS = Array.from(new Set(Object.values(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$subjectUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["schoolSubjects"]).flat())).sort();
const picUrl = (file)=>{
    if (!file) return "/logo.png";
    if (file.startsWith("http")) return file;
    // staff pics live in staff_passport; fall back to the student passport bucket
    return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].storage.from("staff_passport").getPublicUrl(file).data.publicUrl || file;
};
const emptyForm = {
    name: "",
    sex: "",
    address: "",
    class_assigned: "",
    designation: "",
    department: "Academic",
    subjects: [],
    assignments: [],
    email: "",
    phone: "",
    profile_pic: ""
};
function StaffAccounts() {
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [roles, setRoles] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        adminEmails: [],
        devEmails: []
    });
    const [ready, setReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [staff, setStaff] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [assignmentsByStaff, setAssignmentsByStaff] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const [session, setSession] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [loadingData, setLoadingData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [search, setSearch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [statusFilter, setStatusFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    // create/edit modal
    const [formOpen, setFormOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [editing, setEditing] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null); // staff row when editing
    const [form, setForm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(emptyForm);
    const [assignDraft, setAssignDraft] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        class: "",
        subject: "",
        formTeacher: false
    });
    const [picFile, setPicFile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [dragOver, setDragOver] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [saving, setSaving] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // one-time password modal
    const [pwModal, setPwModal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        show: false,
        password: "",
        title: ""
    });
    // Developer-only: the password issued to each staff member, keyed by staff id.
    // A staff member with no entry has changed their own password, so we no longer
    // have anything true to show for them.
    const [creds, setCreds] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const [credsErr, setCredsErr] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    // custom confirmation modal — { show, title, message, confirmText, tone, action }
    // tone: confirm button style (green | blue | red | amber); action runs on Confirm
    const [confirm, setConfirm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const askConfirm = ({ title, message, confirmText, tone = "green", action })=>setConfirm({
            show: true,
            title,
            message,
            confirmText,
            tone,
            action
        });
    const closeConfirm = ()=>setConfirm(null);
    const runConfirm = async ()=>{
        if (!confirm) return;
        const action = confirm.action;
        closeConfirm();
        await action();
    };
    const email = user?.user_metadata?.email;
    const allowed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$authUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isAdmin"])(email, roles.adminEmails) || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$authUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDev"])(email, roles.devEmails);
    // Passwords are narrower than page access: only developers see them, and
    // requireDevCaller on the server re-checks it independently of this flag.
    const showPasswords = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$authUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDev"])(email, roles.devEmails);
    const actorRole = "admin"; // audit convention in this codebase (devs are not logged)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "StaffAccounts.useEffect": ()=>{
            const init = {
                "StaffAccounts.useEffect.init": async ()=>{
                    try {
                        const { data: { user: cu } } = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].auth.getUser();
                        setUser(cu);
                        const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$authUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fetchAuthRoles"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"]);
                        setRoles(r);
                    } catch (e) {
                        console.error(e);
                    } finally{
                        setReady(true);
                    }
                }
            }["StaffAccounts.useEffect.init"];
            init();
        }
    }["StaffAccounts.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "StaffAccounts.useEffect": ()=>{
            if (!allowed) return;
            loadStaff();
            if (showPasswords) loadCredentials();
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from("jmis_settings").select("session").limit(1).then({
                "StaffAccounts.useEffect": ({ data })=>{
                    if (data?.[0]?.session) setSession(data[0].session);
                }
            }["StaffAccounts.useEffect"]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }
    }["StaffAccounts.useEffect"], [
        allowed
    ]);
    const loadStaff = async ()=>{
        setLoadingData(true);
        try {
            const [staffRes, assignRes] = await Promise.all([
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from("jmis_staff").select("*").order("name", {
                    ascending: true
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from("jmis_staff_assignments").select("staff_id, class, subject, assignment_type, academic_session")
            ]);
            if (staffRes.error) throw staffRes.error;
            setStaff(staffRes.data || []);
            const byStaff = {};
            (assignRes.data || []).forEach((r)=>{
                if (!r.staff_id) return;
                (byStaff[r.staff_id] ||= []).push(r);
            });
            setAssignmentsByStaff(byStaff);
        } catch (e) {
            console.error(e);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("Failed to load staff: " + e.message);
        } finally{
            setLoadingData(false);
        }
    };
    // Call a service-role API route with the signed-in admin's bearer token.
    const api = async (url, method, body)=>{
        const { data: { session: sess } } = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].auth.getSession();
        const res = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${sess?.access_token || ""}`
            },
            body: body ? JSON.stringify(body) : undefined
        });
        const json = await res.json().catch(()=>({}));
        if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
        return json;
    };
    // Developers only: read back the passwords we issued. A non-dev calling this
    // gets 403 from the route, so the column simply has no values to show.
    const loadCredentials = async ()=>{
        try {
            const { credentials } = await api("/api/staff-credentials", "GET");
            const map = {};
            (credentials || []).forEach((c)=>{
                if (c?.staff_id) map[c.staff_id] = c;
            });
            setCreds(map);
            setCredsErr("");
        } catch (e) {
            setCreds({});
            // Most likely the credential table has not been created yet. Surface the
            // route's message instead of letting every row claim "changed by staff".
            setCredsErr(e.message);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warn(e.message);
        }
    };
    // Validate a chosen/dropped image and stage it for upload on save.
    const applyPicFile = (file)=>{
        if (!file) return;
        if (!file.type || !file.type.startsWith("image/")) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("Please choose an image file (JPG, PNG, etc.)");
            return;
        }
        setPicFile(file);
    };
    const uploadPic = async (file)=>{
        const ext = file.name.split(".").pop();
        const fileName = `staff/${Date.now()}.${ext}`;
        let { error } = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].storage.from("staff_passport").upload(fileName, file, {
            upsert: false
        });
        if (error) {
            // bucket not created yet — fall back to the long-standing passport bucket
            ({ error } = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].storage.from("passport").upload(`staff-${fileName}`, file, {
                upsert: false
            }));
            if (error) throw error;
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].storage.from("passport").getPublicUrl(`staff-${fileName}`).data.publicUrl;
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].storage.from("staff_passport").getPublicUrl(fileName).data.publicUrl;
    };
    const openCreate = ()=>{
        setEditing(null);
        setForm({
            ...emptyForm,
            assignments: []
        });
        setAssignDraft({
            class: "",
            subject: "",
            formTeacher: false
        });
        setPicFile(null);
        setFormOpen(true);
    };
    const openEdit = (row)=>{
        setEditing(row);
        // Seed the inline editor from this staff member's session-scoped
        // jmis_staff_assignments rows so the diff on save only touches real changes.
        const seeded = (assignmentsByStaff[row.id] || []).filter((a)=>!a.academic_session || !session || a.academic_session === session).map((a)=>({
                key: a.id || `${a.class}-${a.subject}`,
                id: a.id,
                class: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(a.class) || a.class,
                subject: a.subject ?? null,
                assignment_type: a.assignment_type
            }));
        setForm({
            name: row.name || "",
            sex: row.sex || "",
            address: row.address || "",
            class_assigned: row.class_assigned || "",
            designation: row.designation || "",
            department: row.department || "Academic",
            subjects: Array.isArray(row.subjects) ? row.subjects : [],
            assignments: seeded,
            email: row.email || "",
            phone: row.phone || "",
            profile_pic: row.profile_pic || ""
        });
        setAssignDraft({
            class: "",
            subject: "",
            formTeacher: false
        });
        setPicFile(null);
        setFormOpen(true);
    };
    const normSub = (v)=>String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const keyOf = (a)=>a.assignment_type === "class_teacher" ? `CT|${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(a.class)}` : `ST|${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(a.class)}|${normSub(a.subject)}`;
    // Subjects offered follow the class picked in the adder, so a Year 7 pick
    // never lists Creche-only subjects; unknown/legacy labels fall back to all.
    const assignSubjects = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "StaffAccounts.useMemo[assignSubjects]": ()=>{
            const list = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$subjectUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["subjectsForClass"])(assignDraft.class);
            return list.length ? list : ALL_SUBJECTS;
        }
    }["StaffAccounts.useMemo[assignSubjects]"], [
        assignDraft.class
    ]);
    const addAssignment = ()=>{
        const cls = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(assignDraft.class);
        if (!cls) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("Select a class first.");
            return;
        }
        if (!assignDraft.formTeacher && !assignDraft.subject) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("Select a subject (or tick Form teacher).");
            return;
        }
        const entry = assignDraft.formTeacher ? {
            key: `k-${Date.now()}`,
            class: cls,
            subject: null,
            assignment_type: "class_teacher"
        } : {
            key: `k-${Date.now()}`,
            class: cls,
            subject: assignDraft.subject,
            assignment_type: "subject_teacher"
        };
        setForm((f)=>{
            const list = f.assignments || [];
            if (list.some((a)=>keyOf(a) === keyOf(entry))) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("That assignment is already listed.");
                return f;
            }
            // A form teacher owns every subject in the class: adding one drops the
            // now-redundant subject rows for the same class, and a subject row is
            // refused where the class is already covered by a form teacher.
            if (entry.assignment_type === "class_teacher") {
                const next = list.filter((a)=>!((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(a.class) === cls && a.assignment_type === "subject_teacher"));
                return {
                    ...f,
                    assignments: [
                        ...next,
                        entry
                    ]
                };
            }
            if (list.some((a)=>a.assignment_type === "class_teacher" && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(a.class) === cls)) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info(`${cls} is already a form-teacher class — it covers all subjects.`);
                return f;
            }
            return {
                ...f,
                assignments: [
                    ...list,
                    entry
                ]
            };
        });
        setAssignDraft((d)=>({
                ...d,
                subject: "",
                formTeacher: false
            }));
    };
    const removeAssignment = (key)=>setForm((f)=>({
                ...f,
                assignments: (f.assignments || []).filter((a)=>a.key !== key)
            }));
    const doSave = async ()=>{
        setSaving(true);
        try {
            let picPath = form.profile_pic;
            if (picFile) {
                picPath = await uploadPic(picFile);
            }
            // Only Academic staff carry class/subject assignments. The authoritative
            // per-class access lives in jmis_staff_assignments; the flat subjects /
            // class_assigned columns are kept as a derived snapshot for the directory
            // display and the staff portal's legacy fallback.
            const isAcademic = form.department === "Academic";
            const assignments = isAcademic ? form.assignments || [] : [];
            const derivedSubjects = [
                ...new Set(assignments.filter((a)=>a.subject).map((a)=>a.subject))
            ];
            const ctClass = assignments.find((a)=>a.assignment_type === "class_teacher")?.class || "";
            const profileFields = {
                ...form
            };
            delete profileFields.assignments;
            const profile = {
                ...profileFields,
                subjects: derivedSubjects,
                class_assigned: form.class_assigned || ctClass || "",
                profile_pic: picPath
            };
            let staffId = editing?.id;
            if (editing) {
                const { staff: updated } = await api(`/api/staff-accounts/${editing.id}`, "PATCH", {
                    action: "update",
                    profile
                });
                staffId = updated.id;
                setStaff((list)=>list.map((s)=>s.id === editing.id ? updated : s));
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$api$2f$auditLog$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["logAction"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"], {
                    email,
                    role: actorRole,
                    action: "staff_update",
                    targetTable: "jmis_staff",
                    recordId: updated.id,
                    details: {
                        before: editing,
                        after: updated
                    }
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("Staff record updated");
            } else {
                const { staff: created, tempPassword } = await api("/api/staff-accounts", "POST", profile);
                staffId = created.id;
                setStaff((list)=>[
                        ...list,
                        created
                    ].sort((a, b)=>(a.name || "").localeCompare(b.name || "")));
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$api$2f$auditLog$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["logAction"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"], {
                    email,
                    role: actorRole,
                    action: "staff_add",
                    targetTable: "jmis_staff",
                    recordId: created.id,
                    details: {
                        name: created.name,
                        email: created.email,
                        staff_no: created.staff_no
                    }
                });
                setPwModal({
                    show: true,
                    password: tempPassword,
                    title: `Portal login created for ${created.name}${created.staff_no ? ` (${created.staff_no})` : ""}`
                });
                if (showPasswords) loadCredentials();
            }
            // Write class/subject rows — the staff portal reads exactly these.
            if (staffId) {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$staffAssignmentSync$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["syncStaffAssignments"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"], {
                    staffId,
                    desired: assignments,
                    session,
                    email,
                    logAction: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$api$2f$auditLog$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["logAction"]
                });
                if (res.errors.length) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warn(`Saved, but ${res.errors.length} assignment change(s) failed: ${res.errors.slice(0, 2).join(" · ")}`);
                }
                loadStaff();
            }
            setFormOpen(false);
        } catch (e) {
            console.error(e);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(e.message);
        } finally{
            setSaving(false);
        }
    };
    const handleSave = ()=>{
        if (!form.name.trim() || !form.email.trim()) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("NAME and EMAIL are required");
            return;
        }
        askConfirm({
            title: editing ? "Save changes" : "Create staff account",
            message: editing ? `Update the profile for ${form.name.trim()}? Changes take effect immediately, including on the staff portal.` : `Create the staff record for ${form.name.trim()} and a staff portal login? A system-generated password will be shown after saving.`,
            confirmText: editing ? "Yes, save changes" : "Yes, create account",
            tone: "green",
            action: doSave
        });
    };
    const doResetPassword = async (row)=>{
        try {
            const { tempPassword } = await api(`/api/staff-accounts/${row.id}`, "PATCH", {
                action: "reset_password"
            });
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$api$2f$auditLog$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["logAction"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"], {
                email,
                role: actorRole,
                action: "staff_password_reset",
                targetTable: "jmis_staff",
                recordId: row.id,
                details: {
                    name: row.name
                }
            });
            setPwModal({
                show: true,
                password: tempPassword,
                title: `New password for ${row.name}`
            });
            if (showPasswords) loadCredentials();
        } catch (e) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(e.message);
        }
    };
    const handleResetPassword = (row)=>{
        askConfirm({
            title: "Reset password",
            message: `Generate a new temporary password for ${row.name}? Their current password stops working immediately.`,
            confirmText: "Yes, reset password",
            tone: "amber",
            action: ()=>doResetPassword(row)
        });
    };
    // Open the staff portal as this person in a NEW TAB (server mints a one-time
    // Supabase magiclink token; nothing about their password or session changes).
    const doImpersonate = async (row)=>{
        try {
            const { url } = await api(`/api/staff-accounts/${row.id}/impersonate`, "POST");
            const w = window.open(url, "_blank");
            if (!w) __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("Pop-up blocked — allow pop-ups for this site and try again.");
        } catch (e) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(e.message);
        }
    };
    const handleImpersonate = (row)=>{
        askConfirm({
            title: "Open staff portal as " + row.name,
            message: `This opens the Staff Portal in a new browser tab signed in as ${row.name}. ` + "Their own session and password are unchanged. Close the tab when done.",
            confirmText: "Yes, open as staff",
            tone: "blue",
            action: ()=>doImpersonate(row)
        });
    };
    const doStatus = async (row, status)=>{
        try {
            const { staff: updated } = await api(`/api/staff-accounts/${row.id}`, "PATCH", {
                action: "set_status",
                status
            });
            setStaff((list)=>list.map((s)=>s.id === row.id ? updated : s));
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$api$2f$auditLog$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["logAction"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"], {
                email,
                role: actorRole,
                action: "staff_status_change",
                targetTable: "jmis_staff",
                recordId: row.id,
                details: {
                    name: row.name,
                    status
                }
            });
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(`${row.name} is now ${status}`);
        } catch (e) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(e.message);
        }
    };
    const handleStatus = (row, status)=>{
        const messages = {
            suspended: `Suspend ${row.name}'s portal access? They will not be able to start new sessions until reactivated.`,
            blocked: `Block ${row.name}? They will be signed out of the staff portal immediately and cannot sign back in until reactivated.`,
            active: `Reactivate ${row.name}'s portal access?`
        };
        askConfirm({
            title: `${status.charAt(0).toUpperCase() + status.slice(1)} ${row.name}`,
            message: messages[status] || `Change ${row.name}'s status to ${status}?`,
            confirmText: `Yes, set to ${status}`,
            tone: status === "blocked" ? "red" : status === "suspended" ? "amber" : "green",
            action: ()=>doStatus(row, status)
        });
    };
    const copyText = (text, label)=>{
        navigator.clipboard.writeText(text || "").then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(label ? `Copied ${label}'s password` : "Copied to clipboard")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("Select and copy manually"));
    };
    const copyPassword = ()=>copyText(pwModal.password);
    const doDeleteStaff = async (row)=>{
        try {
            await api(`/api/staff-accounts/${row.id}`, "DELETE");
            setStaff((list)=>list.filter((s)=>s.id !== row.id));
            setSelected((prev)=>{
                const next = {
                    ...prev
                };
                delete next[row.id];
                return next;
            });
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$api$2f$auditLog$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["logAction"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$supabaseClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"], {
                email,
                role: actorRole,
                action: "staff_delete",
                targetTable: "jmis_staff",
                recordId: row.id,
                details: {
                    name: row.name,
                    email: row.email,
                    staff_no: row.staff_no
                }
            });
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(`${row.name} removed from the system`);
        } catch (e) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(e.message);
        }
    };
    const handleDeleteStaff = (row)=>{
        askConfirm({
            title: `Delete ${row.name}`,
            message: `Permanently remove ${row.name}${row.staff_no ? ` (${row.staff_no})` : ""} from the system? Their staff record, class/subject assignments and portal login are all deleted. This cannot be undone — use Block instead if you only want to revoke access.`,
            confirmText: "Yes, delete staff",
            tone: "red",
            action: ()=>doDeleteStaff(row)
        });
    };
    // Class/subject assignment is edited inline via the "Class & Subjects" editor
    // in the modal (syncStaffAssignments writes jmis_staff_assignments). The
    // dedicated School-wide Staff Assignments page (/staff_assignments) manages
    // the same rows for bulk / cross-staff work.
    const statusBadge = (status)=>{
        const s = status || "active";
        const cls = s === "active" ? "ok" : s === "suspended" ? "warn" : "danger";
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            className: `ap-badge ${cls}`,
            children: s
        }, void 0, false, {
            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
            lineNumber: 528,
            columnNumber: 12
        }, this);
    };
    // Directory cell: subjects grouped by the class they apply to, straight from
    // jmis_staff_assignments. Falls back to the legacy flat fields when a staff
    // has no assignment rows.
    const assignmentCell = (s)=>{
        const rows = (assignmentsByStaff[s.id] || []).filter((a)=>!a.academic_session || !session || a.academic_session === session);
        if (rows.length === 0) {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: s.class_assigned || "—"
                    }, void 0, false, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 541,
                        columnNumber: 11
                    }, this),
                    (s.subjects || []).length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "ap-hint",
                        children: (s.subjects || []).join(", ")
                    }, void 0, false, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 543,
                        columnNumber: 13
                    }, this)
                ]
            }, void 0, true);
        }
        const byCls = {};
        rows.forEach((r)=>{
            const c = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canonClass"])(r.class) || r.class || "—";
            byCls[c] ||= {
                form: false,
                subjects: []
            };
            if (r.assignment_type === "class_teacher") byCls[c].form = true;
            else if (r.subject) byCls[c].subjects.push(r.subject);
        });
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            style: {
                display: "flex",
                flexDirection: "column",
                gap: 4
            },
            children: Object.entries(byCls).map(([c, v])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            style: {
                                fontWeight: 700
                            },
                            children: c
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 559,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "ap-hint",
                            children: v.form ? "Form teacher — all subjects" : v.subjects.join(", ")
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 560,
                            columnNumber: 13
                        }, this)
                    ]
                }, c, true, {
                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                    lineNumber: 558,
                    columnNumber: 11
                }, this))
        }, void 0, false, {
            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
            lineNumber: 556,
            columnNumber: 7
        }, this);
    };
    const filtered = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "StaffAccounts.useMemo[filtered]": ()=>{
            const q = search.toLowerCase();
            return staff.filter({
                "StaffAccounts.useMemo[filtered]": (s)=>(!statusFilter || (s.status || "active") === statusFilter) && (!q || (s.name || "").toLowerCase().includes(q) || (s.staff_no || "").toLowerCase().includes(q) || (s.email || "").toLowerCase().includes(q) || (s.designation || "").toLowerCase().includes(q) || (s.class_assigned || "").toLowerCase().includes(q))
            }["StaffAccounts.useMemo[filtered]"]);
        }
    }["StaffAccounts.useMemo[filtered]"], [
        staff,
        search,
        statusFilter
    ]);
    if (!ready) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ToastContainer"], {}, void 0, false, {
                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                    lineNumber: 586,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "ap-loading",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "ap-spinner"
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 588,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: "Verifying credentials..."
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 589,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                    lineNumber: 587,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true);
    }
    if (!allowed) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ToastContainer"], {}, void 0, false, {
                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                    lineNumber: 598,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "ap-denied",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiErrorWarningLine"], {}, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 600,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            children: "Not authorised"
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 601,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: "Staff account management is limited to administrators and developers."
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 602,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            className: "ap-btn ghost",
                            onClick: ()=>window.location.href = "/home",
                            children: "Back to Dashboard"
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 603,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                    lineNumber: 599,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$toastify$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ToastContainer"], {}, void 0, false, {
                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                lineNumber: 611,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "ap-page",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "ap-head",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                        className: "ap-title",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "ap-title-ic",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiTeamLine"], {}, void 0, false, {
                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                    lineNumber: 616,
                                                    columnNumber: 45
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 616,
                                                columnNumber: 15
                                            }, this),
                                            "Staff Accounts"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 615,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "ap-sub",
                                        children: "Create staff records with portal logins, reset passwords, and block or suspend access."
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 619,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 614,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ap-actions",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "ap-pill blue",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiTeamLine"], {}, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 622,
                                                columnNumber: 44
                                            }, this),
                                            " ",
                                            staff.length,
                                            " staff"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 622,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "ap-btn primary",
                                        onClick: openCreate,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiAddLine"], {}, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 624,
                                                columnNumber: 15
                                            }, this),
                                            " New Staff Account"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 623,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 621,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 613,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "ap-toolbar",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ap-search",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiSearchLine"], {}, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 631,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        placeholder: "Search by name, staff no, email, role or class",
                                        value: search,
                                        onChange: (e)=>setSearch(e.target.value),
                                        className: "ap-input"
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 632,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 630,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                className: "ap-input",
                                value: statusFilter,
                                onChange: (e)=>setStatusFilter(e.target.value),
                                style: {
                                    maxWidth: 180
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "",
                                        children: "All statuses"
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 641,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "active",
                                        children: "Active"
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 642,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "suspended",
                                        children: "Suspended"
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 643,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: "blocked",
                                        children: "Blocked"
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 644,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 640,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 629,
                        columnNumber: 9
                    }, this),
                    showPasswords && credsErr && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "ap-hint",
                        style: {
                            margin: "0 0 10px",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            color: "#a13834"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiErrorWarningLine"], {}, void 0, false, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 650,
                                columnNumber: 13
                            }, this),
                            " ",
                            credsErr
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 649,
                        columnNumber: 11
                    }, this),
                    loadingData ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "ap-loading",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ap-spinner"
                            }, void 0, false, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 656,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: "Loading staff..."
                            }, void 0, false, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 657,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 655,
                        columnNumber: 11
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "ap-card",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ap-card-head",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "ic",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiTeamLine"], {}, void 0, false, {
                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                            lineNumber: 662,
                                            columnNumber: 36
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 662,
                                        columnNumber: 15
                                    }, this),
                                    "Staff Directory",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "ap-card-sub",
                                        children: [
                                            filtered.length,
                                            " shown of ",
                                            staff.length,
                                            " total"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 664,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 661,
                                columnNumber: 13
                            }, this),
                            filtered.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ap-empty",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiInboxLine"], {}, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 667,
                                        columnNumber: 41
                                    }, this),
                                    " No staff match the current filters."
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 667,
                                columnNumber: 15
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ap-tablewrap",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                    className: "ap-table",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        children: "#"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 673,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        children: "Photo"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 674,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        children: "Name / Staff No"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 675,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        children: "Role"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 676,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        children: "Class & Subjects"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 677,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        children: "Contact"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 678,
                                                        columnNumber: 23
                                                    }, this),
                                                    showPasswords && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        style: {
                                                            minWidth: 190
                                                        },
                                                        children: "Password"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 679,
                                                        columnNumber: 41
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        children: "Status"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 680,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        style: {
                                                            minWidth: 320
                                                        },
                                                        children: "Actions"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 681,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 672,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                            lineNumber: 671,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                            children: filtered.map((s, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "ap-num",
                                                            children: i + 1
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 687,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                                                src: picUrl(s.profile_pic),
                                                                alt: s.name,
                                                                style: {
                                                                    width: 34,
                                                                    height: 34,
                                                                    borderRadius: "50%",
                                                                    objectFit: "cover",
                                                                    background: "var(--container-bg, #f1f5f9)"
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 689,
                                                                columnNumber: 27
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 688,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    style: {
                                                                        fontWeight: 700
                                                                    },
                                                                    children: s.name
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                    lineNumber: 696,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "ap-hint",
                                                                    children: s.staff_no || "—"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                    lineNumber: 697,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 695,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: s.designation || "—"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                    lineNumber: 700,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: `ap-badge ${s.department === "Non-Academic" ? "neutral" : "info"}`,
                                                                    children: s.department || "Academic"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                    lineNumber: 701,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 699,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: assignmentCell(s)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 705,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    style: {
                                                                        fontSize: "0.85rem"
                                                                    },
                                                                    children: s.email || "—"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                    lineNumber: 707,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "ap-hint",
                                                                    children: s.phone || ""
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                    lineNumber: 708,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 706,
                                                            columnNumber: 25
                                                        }, this),
                                                        showPasswords && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: creds[s.id] ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        style: {
                                                                            display: "flex",
                                                                            alignItems: "center",
                                                                            gap: 6
                                                                        },
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                                                style: {
                                                                                    fontSize: "0.8rem",
                                                                                    fontWeight: 800,
                                                                                    background: "var(--container-bg, #f1f5f9)",
                                                                                    padding: "4px 8px",
                                                                                    borderRadius: 7,
                                                                                    whiteSpace: "nowrap"
                                                                                },
                                                                                children: creds[s.id].password
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 715,
                                                                                columnNumber: 35
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                className: "ap-btn sm ghost",
                                                                                title: "Copy this password",
                                                                                onClick: ()=>copyText(creds[s.id].password, s.name),
                                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiFileCopyLine"], {}, void 0, false, {
                                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                    lineNumber: 719,
                                                                                    columnNumber: 37
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 718,
                                                                                columnNumber: 35
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 714,
                                                                        columnNumber: 33
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "ap-hint",
                                                                        children: [
                                                                            creds[s.id].set_at ? `issued ${new Date(creds[s.id].set_at).toLocaleDateString()}` : "on record",
                                                                            creds[s.id].set_by ? ` · by ${creds[s.id].set_by}` : ""
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 722,
                                                                        columnNumber: 33
                                                                    }, this)
                                                                ]
                                                            }, void 0, true) : credsErr ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "ap-hint",
                                                                title: credsErr,
                                                                children: "unavailable"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 728,
                                                                columnNumber: 31
                                                            }, this) : s.auth_user_id ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "ap-badge neutral",
                                                                title: "They set their own password on the staff portal, so nothing is stored for them",
                                                                children: "changed by staff"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 730,
                                                                columnNumber: 31
                                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "ap-hint",
                                                                children: "no portal login"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 732,
                                                                columnNumber: 31
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 711,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: statusBadge(s.status)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 736,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                style: {
                                                                    display: "grid",
                                                                    gridTemplateColumns: "auto auto",
                                                                    gap: 6,
                                                                    justifyContent: "start",
                                                                    alignItems: "center"
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        className: "ap-btn sm ghost",
                                                                        title: "Edit this staff member's profile",
                                                                        onClick: ()=>openEdit(s),
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiEditLine"], {}, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 742,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            " Edit"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 741,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        className: "ap-btn sm ghost",
                                                                        title: "Generate a new temporary password",
                                                                        onClick: ()=>handleResetPassword(s),
                                                                        disabled: !s.auth_user_id,
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiKeyLine"], {}, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 745,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            " Reset Password"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 744,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        className: "ap-btn sm ghost",
                                                                        title: "Open the staff portal as this person in a new tab",
                                                                        onClick: ()=>handleImpersonate(s),
                                                                        disabled: !s.auth_user_id,
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiLoginBoxLine"], {}, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 748,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            " Sign in as Staff"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 747,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    (s.status || "active") === "active" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                className: "ap-btn sm ghost",
                                                                                title: "Temporarily suspend portal access",
                                                                                onClick: ()=>handleStatus(s, "suspended"),
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiPauseCircleLine"], {}, void 0, false, {
                                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                        lineNumber: 753,
                                                                                        columnNumber: 35
                                                                                    }, this),
                                                                                    " Suspend"
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 752,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                className: "ap-btn sm ghost",
                                                                                style: {
                                                                                    color: "#a13834"
                                                                                },
                                                                                title: "Block portal access and force sign-out",
                                                                                onClick: ()=>handleStatus(s, "blocked"),
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiForbidLine"], {}, void 0, false, {
                                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                        lineNumber: 756,
                                                                                        columnNumber: 35
                                                                                    }, this),
                                                                                    " Block"
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 755,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        className: "ap-btn sm ghost",
                                                                        style: {
                                                                            color: "#0f5132"
                                                                        },
                                                                        title: "Restore portal access",
                                                                        onClick: ()=>handleStatus(s, "active"),
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiPlayCircleLine"], {}, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 761,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            " Activate"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 760,
                                                                        columnNumber: 31
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        className: "ap-btn sm ghost",
                                                                        style: {
                                                                            color: "#a13834"
                                                                        },
                                                                        title: "Permanently remove this staff member and their portal login",
                                                                        onClick: ()=>handleDeleteStaff(s),
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiDeleteBinLine"], {}, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 765,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            " Delete"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 764,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 740,
                                                                columnNumber: 27
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 737,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, s.id ?? `${s.name}-${i}`, true, {
                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                    lineNumber: 686,
                                                    columnNumber: 23
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                            lineNumber: 684,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                    lineNumber: 670,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 669,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 660,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                lineNumber: 612,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"], {
                show: formOpen,
                onHide: ()=>setFormOpen(false),
                centered: true,
                dialogClassName: "ap-modal-lg",
                contentClassName: "ap-modal-content",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Header, {
                        className: "ap-modal-head",
                        closeButton: true,
                        closeVariant: "white",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Title, {
                            style: {
                                fontSize: "1.05rem",
                                fontWeight: 800
                            },
                            children: editing ? `Edit ${editing.name}` : "New Staff Account"
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 782,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 781,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Body, {
                        className: "ap-modal-body",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "ap-form-grid",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Full Name *"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 789,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                className: "ap-input",
                                                value: form.name,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        name: e.target.value
                                                    }),
                                                placeholder: "e.g. Mrs. Jane Doe"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 790,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 788,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Sex"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 793,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                className: "ap-input",
                                                value: form.sex,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        sex: e.target.value
                                                    }),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "",
                                                        children: "Select..."
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 795,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "Male",
                                                        children: "Male"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 796,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "Female",
                                                        children: "Female"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 797,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 794,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 792,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Staff No"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 801,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                className: "ap-input",
                                                value: editing?.staff_no || "",
                                                readOnly: true,
                                                disabled: true,
                                                placeholder: "Auto-generated (JMI-0001)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 802,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "ap-hint",
                                                children: "Assigned automatically when the record is saved."
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 803,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 800,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Designation"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 806,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                className: "ap-input",
                                                value: form.designation,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        designation: e.target.value
                                                    }),
                                                placeholder: "e.g. Class Teacher, Bursar, Security"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 807,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 805,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Department"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 810,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                className: "ap-input",
                                                value: form.department,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        department: e.target.value
                                                    }),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "Academic",
                                                        children: "Academic"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 812,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "Non-Academic",
                                                        children: "Non-Academic"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 813,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 811,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 809,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Class (primary / form-teacher)"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 817,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                className: "ap-input",
                                                value: form.class_assigned,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        class_assigned: e.target.value
                                                    }),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: "",
                                                        children: "No specific class"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 819,
                                                        columnNumber: 17
                                                    }, this),
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CLASS_OPTIONS"].map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: c,
                                                            children: c
                                                        }, c, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 820,
                                                            columnNumber: 43
                                                        }, this))
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 818,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "ap-hint",
                                                children: 'Optional, informational — the authoritative class/subject access is set in "Class & Subjects" below.'
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 822,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 816,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Email *"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 825,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                className: "ap-input",
                                                type: "email",
                                                value: form.email,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        email: e.target.value
                                                    }),
                                                placeholder: "staff@jmisschool.edu.ng",
                                                disabled: !!editing
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 826,
                                                columnNumber: 15
                                            }, this),
                                            editing && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "ap-hint",
                                                children: "Login email is fixed here — the staff member can replace it themselves on their portal Profile page. Staff can also always sign in with their full name."
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 827,
                                                columnNumber: 27
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 824,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Phone Number"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 830,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                className: "ap-input",
                                                value: form.phone,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        phone: e.target.value
                                                    }),
                                                placeholder: "080..."
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 831,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 829,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        style: {
                                            gridColumn: "1 / -1"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Address"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 834,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                className: "ap-input",
                                                value: form.address,
                                                onChange: (e)=>setForm({
                                                        ...form,
                                                        address: e.target.value
                                                    }),
                                                placeholder: "Home address"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 835,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 833,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        style: {
                                            gridColumn: "1 / -1"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Class & Subjects"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 838,
                                                columnNumber: 15
                                            }, this),
                                            form.department === "Academic" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        style: {
                                                            display: "flex",
                                                            flexWrap: "wrap",
                                                            gap: 8,
                                                            alignItems: "flex-end",
                                                            marginBottom: 8
                                                        },
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                style: {
                                                                    minWidth: 150
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "ap-hint",
                                                                        style: {
                                                                            display: "block",
                                                                            marginBottom: 2
                                                                        },
                                                                        children: "Class"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 843,
                                                                        columnNumber: 23
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                                        className: "ap-input",
                                                                        value: assignDraft.class,
                                                                        onChange: (e)=>setAssignDraft((d)=>({
                                                                                    ...d,
                                                                                    class: e.target.value,
                                                                                    subject: ""
                                                                                })),
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                                value: "",
                                                                                children: "Select class…"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 845,
                                                                                columnNumber: 25
                                                                            }, this),
                                                                            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$classOptions$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CLASS_OPTIONS"].map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                                    value: c,
                                                                                    children: c
                                                                                }, c, false, {
                                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                    lineNumber: 846,
                                                                                    columnNumber: 51
                                                                                }, this))
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 844,
                                                                        columnNumber: 23
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 842,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                style: {
                                                                    minWidth: 190
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "ap-hint",
                                                                        style: {
                                                                            display: "block",
                                                                            marginBottom: 2
                                                                        },
                                                                        children: "Subject"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 850,
                                                                        columnNumber: 23
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                                        className: "ap-input",
                                                                        value: assignDraft.subject,
                                                                        disabled: assignDraft.formTeacher || !assignDraft.class,
                                                                        onChange: (e)=>setAssignDraft((d)=>({
                                                                                    ...d,
                                                                                    subject: e.target.value
                                                                                })),
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                                value: "",
                                                                                children: assignDraft.formTeacher ? "All subjects (form teacher)" : assignDraft.class ? "Select subject…" : "Pick a class first"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                lineNumber: 852,
                                                                                columnNumber: 25
                                                                            }, this),
                                                                            !assignDraft.formTeacher && assignSubjects.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                                    value: s,
                                                                                    children: s
                                                                                }, s, false, {
                                                                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                                    lineNumber: 853,
                                                                                    columnNumber: 80
                                                                                }, this))
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 851,
                                                                        columnNumber: 23
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 849,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                                style: {
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    gap: 6,
                                                                    fontSize: "0.85rem",
                                                                    cursor: "pointer",
                                                                    paddingBottom: 8
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                        type: "checkbox",
                                                                        checked: assignDraft.formTeacher,
                                                                        onChange: (e)=>setAssignDraft((d)=>({
                                                                                    ...d,
                                                                                    formTeacher: e.target.checked
                                                                                }))
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 857,
                                                                        columnNumber: 23
                                                                    }, this),
                                                                    "Form teacher (all subjects)"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 856,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                className: "ap-btn sm ghost",
                                                                onClick: addAssignment,
                                                                style: {
                                                                    marginBottom: 4
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiAddLine"], {}, void 0, false, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 861,
                                                                        columnNumber: 23
                                                                    }, this),
                                                                    " Add"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 860,
                                                                columnNumber: 21
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 841,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        style: {
                                                            display: "flex",
                                                            flexWrap: "wrap",
                                                            gap: 6,
                                                            maxHeight: 140,
                                                            overflowY: "auto",
                                                            border: "1px solid var(--card-border, #e5e7eb)",
                                                            borderRadius: 10,
                                                            padding: "8px 10px"
                                                        },
                                                        children: (form.assignments || []).length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "ap-hint",
                                                            children: "No class/subject assignments yet."
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                            lineNumber: 866,
                                                            columnNumber: 23
                                                        }, this) : (form.assignments || []).map((a)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "ap-badge info",
                                                                style: {
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    gap: 6
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                        children: a.class
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 869,
                                                                        columnNumber: 25
                                                                    }, this),
                                                                    " — ",
                                                                    a.assignment_type === "class_teacher" ? "Form teacher (all subjects)" : a.subject,
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        className: "ap-btn sm ghost",
                                                                        style: {
                                                                            padding: "0 4px",
                                                                            color: "#a13834"
                                                                        },
                                                                        title: "Remove",
                                                                        onClick: ()=>removeAssignment(a.key),
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiCloseLine"], {}, void 0, false, {
                                                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                            lineNumber: 871,
                                                                            columnNumber: 27
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 870,
                                                                        columnNumber: 25
                                                                    }, this)
                                                                ]
                                                            }, a.key, true, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 868,
                                                                columnNumber: 23
                                                            }, this))
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 864,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "ap-hint",
                                                        style: {
                                                            marginTop: 6,
                                                            display: "block"
                                                        },
                                                        children: [
                                                            "Each assignment binds a subject to a specific class — different classes can share a subject with different teachers. A ",
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                children: "Form teacher"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 877,
                                                                columnNumber: 140
                                                            }, this),
                                                            " covers every subject in that class."
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 876,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "ap-hint",
                                                children: [
                                                    "Subject/class assignment is only available for ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: "Academic"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 881,
                                                        columnNumber: 90
                                                    }, this),
                                                    " staff."
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 881,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 837,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "ap-field",
                                        style: {
                                            gridColumn: "1 / -1"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "ap-label",
                                                children: "Profile Picture"
                                            }, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 885,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                onDragEnter: (e)=>{
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setDragOver(true);
                                                },
                                                onDragOver: (e)=>{
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    if (!dragOver) setDragOver(true);
                                                },
                                                onDragLeave: (e)=>{
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setDragOver(false);
                                                },
                                                onDrop: (e)=>{
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setDragOver(false);
                                                    applyPicFile(e.dataTransfer?.files?.[0]);
                                                },
                                                style: {
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 14,
                                                    padding: 12,
                                                    borderRadius: 10,
                                                    border: `1.5px dashed ${dragOver ? "#1e5128" : "#cbd5e1"}`,
                                                    background: dragOver ? "rgba(30,81,40,.06)" : "transparent",
                                                    transition: "border-color .15s ease, background .15s ease"
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        style: {
                                                            position: "relative",
                                                            width: 56,
                                                            height: 56,
                                                            borderRadius: "50%",
                                                            overflow: "hidden",
                                                            background: "var(--container-bg, #f1f5f9)",
                                                            display: "inline-flex",
                                                            flex: "0 0 auto"
                                                        },
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                                                src: picFile ? URL.createObjectURL(picFile) : picUrl(form.profile_pic),
                                                                alt: "",
                                                                style: {
                                                                    width: "100%",
                                                                    height: "100%",
                                                                    objectFit: "cover"
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 894,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiCameraLine"], {
                                                                style: {
                                                                    position: "absolute",
                                                                    right: 4,
                                                                    bottom: 4,
                                                                    background: "rgba(30,81,40,.85)",
                                                                    color: "#fff",
                                                                    borderRadius: "50%",
                                                                    padding: 3,
                                                                    width: 18,
                                                                    height: 18
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 895,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 893,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        style: {
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            gap: 6
                                                        },
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                type: "file",
                                                                accept: "image/*",
                                                                onChange: (e)=>applyPicFile(e.target.files?.[0] || null),
                                                                style: {
                                                                    fontSize: "0.85rem"
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 898,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "ap-hint",
                                                                style: {
                                                                    margin: 0,
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    gap: 5
                                                                },
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiUploadLine"], {}, void 0, false, {
                                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                        lineNumber: 900,
                                                                        columnNumber: 21
                                                                    }, this),
                                                                    " or drag & drop an image here"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                                lineNumber: 899,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                        lineNumber: 897,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 886,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 884,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 787,
                                columnNumber: 11
                            }, this),
                            !editing && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "ap-hint",
                                style: {
                                    marginTop: 12
                                },
                                children: [
                                    "A portal login will be created with a system-generated default password shown after saving.",
                                    showPasswords && " Developers can read it again in the Password column."
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 907,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 786,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Footer, {
                        className: "ap-modal-foot",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "ap-btn ghost",
                                onClick: ()=>setFormOpen(false),
                                disabled: saving,
                                children: "Cancel"
                            }, void 0, false, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 914,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "ap-btn primary",
                                onClick: handleSave,
                                disabled: saving,
                                children: saving ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiLoader4Line"], {
                                            className: "spin"
                                        }, void 0, false, {
                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                            lineNumber: 916,
                                            columnNumber: 25
                                        }, this),
                                        " Saving..."
                                    ]
                                }, void 0, true) : editing ? "Save Changes" : "Create Account"
                            }, void 0, false, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 915,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 913,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                lineNumber: 780,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"], {
                show: pwModal.show,
                onHide: ()=>setPwModal({
                        show: false,
                        password: "",
                        title: ""
                    }),
                centered: true,
                contentClassName: "ap-modal-content",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Header, {
                        className: "ap-modal-head",
                        closeButton: true,
                        closeVariant: "white",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Title, {
                            style: {
                                fontSize: "1.05rem",
                                fontWeight: 800
                            },
                            children: pwModal.title
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 924,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 923,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Body, {
                        className: "ap-modal-body",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                style: {
                                    margin: "0 0 10px"
                                },
                                children: [
                                    "Share this temporary password with the staff member.",
                                    showPasswords ? " Developers also see it in the Password column until the staff member sets their own — at which point it is forgotten here." : " It is shown here only; use Reset Password to issue a new one later."
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 927,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                        style: {
                                            fontSize: "1.15rem",
                                            fontWeight: 800,
                                            background: "var(--container-bg, #f1f5f9)",
                                            padding: "10px 16px",
                                            borderRadius: 10,
                                            letterSpacing: 1
                                        },
                                        children: pwModal.password
                                    }, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 934,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "ap-btn ghost",
                                        onClick: copyPassword,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiFileCopyLine"], {}, void 0, false, {
                                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                                lineNumber: 935,
                                                columnNumber: 69
                                            }, this),
                                            " Copy"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 935,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 933,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 926,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Footer, {
                        className: "ap-modal-foot",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            className: "ap-btn primary",
                            onClick: ()=>setPwModal({
                                    show: false,
                                    password: "",
                                    title: ""
                                }),
                            children: "Done"
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 939,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                        lineNumber: 938,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                lineNumber: 922,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"], {
                show: !!confirm,
                onHide: closeConfirm,
                centered: true,
                contentClassName: "ap-modal-content",
                children: confirm && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Header, {
                            className: "ap-modal-head" + (confirm.tone === "red" ? " red" : confirm.tone === "amber" ? " amber" : confirm.tone === "blue" ? " blue" : ""),
                            closeButton: true,
                            closeVariant: "white",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Title, {
                                style: {
                                    fontSize: "1.05rem",
                                    fontWeight: 800
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiErrorWarningLine"], {}, void 0, false, {
                                        fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                        lineNumber: 953,
                                        columnNumber: 17
                                    }, this),
                                    " ",
                                    confirm.title
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                lineNumber: 952,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 947,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Body, {
                            className: "ap-modal-body",
                            children: confirm.message
                        }, void 0, false, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 956,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$bootstrap$2f$esm$2f$Modal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Modal$3e$__["Modal"].Footer, {
                            className: "ap-modal-foot",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    className: "ap-btn ghost",
                                    onClick: closeConfirm,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$icons$2f$ri$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RiCloseLine"], {}, void 0, false, {
                                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                            lineNumber: 958,
                                            columnNumber: 71
                                        }, this),
                                        " Cancel"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                    lineNumber: 958,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    className: `ap-btn ${confirm.tone}`,
                                    onClick: runConfirm,
                                    children: confirm.confirmText
                                }, void 0, false, {
                                    fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                                    lineNumber: 959,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                            lineNumber: 957,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true)
            }, void 0, false, {
                fileName: "[project]/src/pages_components/StaffAccounts.jsx",
                lineNumber: 944,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true);
}
_s(StaffAccounts, "AbTDu2HRV+1isiVdebk/Xi2Er1A=");
_c = StaffAccounts;
var _c;
__turbopack_context__.k.register(_c, "StaffAccounts");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/pages_components/StaffAccounts.jsx [app-client] (ecmascript, next/dynamic entry)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/pages_components/StaffAccounts.jsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=src_2ec1df8c._.js.map