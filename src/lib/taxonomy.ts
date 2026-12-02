// Groups the thousands of ways portals write the same role or skill.
// Order matters in ROLES: the first pattern that matches wins, so specific roles sit above general ones.

export const FIELDS = [
  "Software and IT",
  "Data and AI",
  "Design and video",
  "Marketing and content",
  "Sales",
  "Finance and accounting",
  "HR and recruitment",
  "Operations and admin",
  "Customer support",
  "Core engineering",
  "Teaching and counselling",
  "Healthcare",
  "Other",
] as const;
export type Field = (typeof FIELDS)[number];

// The report's two categories. Move a field by editing TECH.
export const GROUPS = ["Tech", "Non-tech"] as const;
export type Group = (typeof GROUPS)[number];
const TECH: Field[] = ["Software and IT", "Data and AI", "Core engineering"];
export const groupOf = (field: Field): Group => (TECH.includes(field) ? "Tech" : "Non-tech");

const ROLES: [string, Field, RegExp][] = [
  // Titles that contain a misleading general word
  ["Data annotator", "Data and AI", /annotat|data label|rlhf|ai train(er|ing)|search engine evaluat|conversation record|data contributor|egocentric|ai data (special|outreach)/],
  ["Interpreter / translator", "Other", /interpret|translat|transcri/],
  ["Career / academic counsellor", "Teaching and counselling", /coun[sc]e?l|councel|(academic|student|career|program|education|admission|enrol)\w* (\w+ )?(advis|consult|success|officer|manager|executive|associate|specialist)|study ?abroad|admissions?\b/],
  ["Medical coder / billing", "Healthcare", /medical (cod|bill|scrib)|\bar caller|revenue cycle|\brcm\b|us healthcare/],
  ["Clinical / pharma associate", "Healthcare", /pharma|clinical|drug safety|medical (writ|rep|review)|lab(oratory)? tech|biotech|microbiolog/],
  ["Nurse / care provider", "Healthcare", /nurs(e|ing)\b|caregiver|physiotherap|dietit|nutrition|psycholog|therapist|\bdoctor|optometr|dentist/],
  ["Video editor", "Design and video", /video|film|cinematogra|reels?\b|premiere/],
  ["Photographer", "Design and video", /photo(graph|shoot)/],
  ["Teacher / trainer", "Teaching and counselling", /teach|tutor|faculty|educator|lectur|professor|\btrainer\b|coach|instructor|academics? (associate|specialist|content)|subject matter/],

  // Software and IT
  ["QA / test engineer", "Software and IT", /\bqa\b|quality assurance (eng|analyst|test)|software test|test(ing)? (eng|analyst)|\btester\b|\bsdet\b|automation test/],
  ["DevOps / cloud engineer", "Software and IT", /devops|cloud|\baws\b|azure|site reliab|\bsre\b|kubernetes/],
  ["Cybersecurity analyst", "Software and IT", /cyber|information security|infosec|security (analyst|engineer|operations)|\bsoc\b|penetration|ethical hack|\bvapt\b/],
  ["Mobile app developer", "Software and IT", /android|\bios\b|flutter|react native|reach native|mobile (app|dev)|\bapp develop/],
  ["Full stack developer", "Software and IT", /full[ -]?stack|\bmern\b|\bmean\b/],
  ["Front end developer", "Software and IT", /front[ -]?end|react(\.?js)?\b|angular|\bvue|ui develop/],
  ["Game developer", "Software and IT", /\bgame (dev|prog)|\bunity\b|unreal/],
  ["Embedded / IoT engineer", "Core engineering", /embedded|firmware|\biot\b|\bvlsi|\bpcb\b|robotic/],
  ["AI / ML engineer", "Data and AI", /^(?!.*(market|sales|social|content|graphic|design|customer|business|growth|recruit|talent|\bseo\b|search engine|tender)).*(\bai\b|\bml\b|artificial intel|machine learning|deep learning|\bnlp\b|computer vision|\bllm|promp?t eng|gen ?ai|generative)/],
  ["Data scientist", "Data and AI", /data scien/],
  ["Data engineer", "Data and AI", /data engineer|\betl\b|big data|analytics engineer|\bsql\b|database/],
  ["MIS executive", "Data and AI", /\bmis\b/],
  ["Data analyst", "Data and AI", /data (\w+ )?analy|power ?bi|tableau|business intel|\bbi\b|(web|product|marketing|people|business) analytics|marketing analyst|analytics (assoc|exec|intern|trainee|analyst)/],
  ["Data entry / back office", "Operations and admin", /data entry|computer operator|typist|typing|back ?office|document (verif|process)|data (process|operator)/],
  ["IT support engineer", "Software and IT", /(it|technical|tech|desktop|application|system|product|network|devops|software)( &| and)? ?(\w+ )?support|service desk|help ?desk|system admin|network (eng|admin)|^support engineer|\bl1\b|it executive|noc eng/],
  ["Back end developer", "Software and IT", /back[ -]?end|node(\.?js)?\b|java (dev|eng|prog)|python (dev|eng|prog)|\bphp\b|laravel|\.net|django|spring|golang/],
  ["Web developer", "Software and IT", /web (dev|prog)|wordpress|shopify (dev|exec)|website/],
  ["ERP / CRM consultant", "Software and IT", /salesforce|\bsap\b|\berp\b|servicenow|odoo|zoho/],
  ["Software developer", "Software and IT", /^(?!.*(sales|writ|editor|content)).*(software|\bsde\b|programmer|\bdeveloper\b|\bswe\b|coding|java\b|javascript|typescript|python|it (engineer|fresher|trainee)|web3|blockchain)/],

  // Design
  ["UI/UX designer", "Design and video", /\bui\b|\bux\b|product design(er)?\b|user (interface|experience)/],
  ["3D / animation artist", "Design and video", /\b3d\b|animat|\bvfx\b|motion (graphic|design)|\bcgi\b|game art|blender/],
  ["Interior designer / architect", "Design and video", /interior|architect(?!ure eng)|landscape|draught|draft(s)?man/],
  ["Fashion / textile designer", "Design and video", /fashion|textile|garment|apparel|jewell?e?ry|merchandis/],
  ["Graphic designer", "Design and video", /graphic|visual design|creative design|design(er)? (intern|trainee|associate|executive)|\bdesigner\b|illustrat/],

  // Finance, HR
  ["Recruiter", "HR and recruitment", /recruit|talent acqui|bench sales|sourcing|staffing/],
  ["HR executive", "HR and recruitment", /\bhr\b|human resource|payroll|people (ops|operations|partner)|employee (rel|eng)/],
  ["Investment / research analyst", "Finance and accounting", /equity|investment (bank|anal|assoc|research)|research analyst|credit (anal|rat)|financial (anal|model)|valuation|stock|trading|trader|wealth|mutual fund|portfolio/],
  ["Banking / loan officer", "Finance and accounting", /\bbank|\bloan|credit (officer|exec|manager)|relationship officer|insurance|collection|underwrit|finance officer|financial officer|\bkyc\b/],
  ["Accountant", "Finance and accounting", /account(ant|ing|s\b)|charted accou|\bca\b|chartered|tally|\bgst\b|\btax(ation)?\b|audit|book ?keep|accounts? (pay|rec)|record to report|\bp2p\b|\br2r\b|billing|article(ship| assistant)/],
  ["Finance executive", "Finance and accounting", /financ|treasury|revops|fp&a|economist/],

  // Sales sits above marketing so "sales and marketing executive" lands here
  ["Telecaller", "Sales", /tele ?-?call|tele-? ?sales|telesales|tele fund|cold call|calling|\bcaller\b/],
  ["Inside sales / pre-sales", "Sales", /inside sales|pre-? ?sales|sales dev|\bsdr\b|lead gen|customer acqui|acquisition/],
  ["Field sales executive", "Sales", /field (sales|exec|officer)|retail|store|showroom|car sales|outside sales|territory|area sales|medical rep/],
  ["Business development executive", "Sales", /business (dev|growth|expansion)|\bbd[eam]\b|b2b sales|corporate (sales|dev)|client acq|partnership|key account|account manag|growth (assoc|rep|manag|operat|exec)|alliances/],
  ["Sales executive", "Sales", /\bsales?\b|real estate|property consult|fundrais|investment advis|relationship (manag|exec)/],

  // Marketing and content
  ["SEO / performance marketer", "Marketing and content", /\bseo\b|\bsem\b|\bppc\b|performance market|google ads|paid (media|ads)|media buy|ad operations|growth market/],
  ["Social media executive", "Marketing and content", /social media|influencer|community (man|lead|exec|assoc)|instagram|content creat|meme/],
  ["E-commerce executive", "Marketing and content", /e-?commerce|marketplace|amazon|flipkart|catalog/],
  ["Content writer", "Marketing and content", /content|copy ?writ|\bwriter\b|editor(ial)?\b|journalis|blog|\bscript|proof ?read/],
  ["Digital marketing executive", "Marketing and content", /digital market|e-?mail market|online market/],
  ["Marketing executive", "Marketing and content", /market|brand|public relation|\bpr\b|communications?\b|advertis|campaign|event/],

  // Support and operations
  ["Customer success associate", "Customer support", /customer success|client (success|serv|exp|rel)|onboarding|customer relation|\bcrm\b/],
  ["Customer support associate", "Customer support", /customer|support|voice|chat process|\bbpo\b|\bbpm\b|call cent|guest|international process|process (assoc|exec|consult)/],
  ["Business analyst", "Operations and admin", /business anal|process analyst|functional consult|(business|management|process) consult|strategy/],
  ["Product / project associate", "Operations and admin", /product (man|assoc|owner|oper|growth|exec)|\bapm\b|project (man|coord|exec|assoc|engineer)|program (man|coord|assoc)|scrum/],
  ["Founder's office associate", "Operations and admin", /founder|chief of staff|\bmd'?s? office|ceo/],
  ["Supply chain / logistics executive", "Operations and admin", /supply|logistic|warehous|inventory|procure|purchas|transport|dispatch|import|export|vendor|fleet/],
  ["Hotel / travel executive", "Operations and admin", /hotel|travel|\btour\b|\btrip|touris|hospitality|\bchef|reservation|food|\bkitchen|cabin crew|front desk/],
  ["Office administrator", "Operations and admin", /admin|reception|front office|office (assist|exec|coord)|executive ass|personal (assist|manag)|secretar|virtual assist/],
  ["Legal associate", "Other", /legal|law(yer)?\b|advocate|compliance|company secretary|paralegal/],

  // Core engineering
  ["Civil / site engineer", "Core engineering", /civil|site (eng|super|survey)|structural|quantity survey|construction|\bbim\b|survey|estimat/],
  ["Mechanical / design engineer", "Core engineering", /mechanic|design eng|\bcad\b|\bcnc\b|automobile|automotive|refriger|hvac|product develop|solidworks|tool/],
  ["Electrical / electronics engineer", "Core engineering", /electric|electronic|instrument|solar|power (sys|plant)|automation|\bplc\b/],
  ["Production / quality engineer", "Core engineering", /production|manufactur|quality|maintenance|machine|mechine|plant|process eng|industrial|safety|\bhse\b|chemical eng/],
  ["Graduate engineer trainee", "Core engineering", /graduate engineer|\bget\b|engineer(ing)? (trainee|assoc|intern)|diploma|apprentice|technician|\bengineer\b/],

  ["Management trainee", "Operations and admin", /management (trainee|intern|assoc)|general manage|graduate trainee|business assoc/],
  ["Operations executive", "Operations and admin", /operation|\bops\b|coordinat|co-ordinat/],
];

export function roleOf(title: string): { role: string; field: Field } {
  const t = title.toLowerCase();
  const hit = ROLES.find(([, , pattern]) => pattern.test(t));
  if (hit) return { role: hit[0], field: hit[1] };
  // An ungrouped title stays visible under its own name, so a genuinely new role can still surface.
  const name = t.replace(/\(.*?\)|\[.*?\]/g, " ").split(/ [|@–-] /)[0].replace(/\b(jr|junior|senior|trainee|intern|internship|fresher|freshers|associate)\b\.?/g, " ").replace(/[^\p{L}\p{N}&/+#. ]/gu, " ").replace(/\s+/g, " ").trim() || t;
  return { role: name[0].toUpperCase() + name.slice(1), field: "Other" };
}

export type SkillKind = "job" | "workplace";

const WORKPLACE = /proficiency|language skill|communicat|interpersonal|teamwork|team (work|player|manage)|collaborat|time management|problem[- ]solv|leadership|attention to detail|multi-?task|adaptab|creative thinking|^creativity|^self[- ]|presentation|coordinat|^networking$|emotional|^analytical|critical thinking|public speaking|work ethic|organi[sz]ation(al)? skill|computer (skills|literacy)|^typing$|decision[- ]making|^flexib|^patience|^confiden|^punctual|motivat|^listening|active listening|^initiative|willing|accountab/;

// Canonical name -> the ways portals write it, lower case.
const ALIASES: Record<string, string[]> = {
  Excel: ["ms-excel", "ms excel", "advanced excel", "microsoft excel", "excel skills", "advance excel"],
  "Microsoft Office": ["ms-office", "ms office", "microsoft office suite", "ms office suite", "office 365", "microsoft 365"],
  Word: ["ms-word", "ms word", "microsoft word"],
  PowerPoint: ["ms-powerpoint", "ms powerpoint", "microsoft powerpoint"],
  "English (spoken)": ["english proficiency (spoken)", "spoken english", "english communication", "english"],
  "English (written)": ["english proficiency (written)", "written english"],
  Communication: ["effective communication", "communication skills", "communication", "spoken communication", "verbal communication", "written communication", "oral communication", "excellent communication", "strong communication", "communication (spoken and written)", "written and verbal communication", "verbal and written communication"],
  "Interpersonal skills": ["interpersonal", "interpersonal skill"],
  Teamwork: ["collaboration", "team player", "team work", "team collaboration"],
  "Problem solving": ["problem-solving", "problem solving skills"],
  "Analytical thinking": ["analytical skills", "analytical", "critical thinking", "analytical thinking"],
  Presentation: ["presentation skills"],
  Negotiation: ["negotiations", "negotiation skills"],
  "Client relationship management": ["client relationship management (crm)", "client relationship", "client relations", "customer relationship management", "customer relationship management (crm)", "client interaction", "client servicing"],
  "CRM software": ["crm", "crm software", "crm tools"],
  "Data analysis": ["data analytics", "data analysis", "data interpretation", "research and analytics"],
  "Data visualisation": ["data visualization", "data visualisation"],
  "Artificial intelligence": ["ai", "artificial intelligence", "artificial intelligence (ai)", "ai/ml"],
  "Generative AI tools": ["generative ai", "generative ai tools", "genai", "gen ai", "chatgpt", "claude", "ai tools", "prompt engineering", "gemini", "midjourney"],
  "Machine learning": ["machine learning", "ml", "machine learning (ml)"],
  "Natural language processing": ["natural language processing (nlp)", "nlp"],
  React: ["react.js", "reactjs", "react js"],
  "Node.js": ["nodejs", "node js", "node"],
  JavaScript: ["javascript", "js", "java script"],
  TypeScript: ["typescript"],
  HTML: ["html", "html5"],
  CSS: ["css", "css3"],
  SQL: ["sql", "mysql", "postgresql", "sql server", "ms sql server", "database management system (dbms)", "rdbms"],
  "C / C++": ["c++", "c++ programming", "c programming", "c", "c/c++"],
  "REST APIs": ["rest api", "rest apis", "restful apis", "restful api"],
  "Data structures and algorithms": ["data structures", "algorithms", "dsa", "data structures & algorithms"],
  AWS: ["amazon web services (aws)", "amazon web services", "amazon web server (aws)"],
  "Cloud computing": ["cloud computing", "cloud"],
  Git: ["github", "git", "version control"],
  SEO: ["search engine optimization (seo)", "search engine optimization"],
  "Search ads (SEM)": ["search engine marketing (sem)", "google adwords", "google ads"],
  "Social media marketing": ["social media marketing", "social media", "social media management", "instagram marketing", "facebook marketing", "linkedin marketing"],
  "Facebook and Instagram ads": ["facebook ads", "meta ads", "facebook ads manager"],
  "Digital marketing": ["digital marketing", "digital advertising"],
  "Content writing": ["content writing", "blogging", "creative writing", "copywriting"],
  "Market research": ["market research", "market analysis", "business research"],
  "Marketing strategy": ["marketing strategies", "marketing strategy", "marketing campaigns"],
  "B2B sales": ["b2b sales", "corporate sales"],
  Sales: ["sales", "sales strategy", "sales management", "sales support", "sales pitch"],
  Photoshop: ["adobe photoshop", "photoshop"],
  Illustrator: ["adobe illustrator", "illustrator"],
  "Premiere Pro": ["adobe premiere pro", "premiere pro"],
  "After Effects": ["adobe after effects", "after effects"],
  InDesign: ["adobe indesign"],
  CapCut: ["capcut"],
  CATIA: ["catia"],
  "Adobe Creative Suite": ["adobe creative suite", "adobe creative cloud"],
  "Video editing": ["video editing", "video making"],
  "UI/UX design": ["ui & ux design", "ui/ux", "ui/ux design", "ux design", "ui design", "user interface (ui) development"],
  "3ds Max": ["autodesk 3ds max"],
  SketchUp: ["google sketchup"],
  Revit: ["autodesk revit"],
  "Fusion 360": ["autodesk fusion 360"],
  Tally: ["tally", "tally erp", "tally erp 9", "tally prime", "tallyprime"],
  Accounting: ["accounting", "accounting software", "bookkeeping", "financial accounting"],
  Taxation: ["taxation", "gst", "income tax", "direct tax"],
  "Financial modelling": ["financial modeling", "financial modelling"],
  "Financial analysis": ["financial analysis", "financial planning", "financial reporting"],
  Recruitment: ["recruitment", "resume screening", "interviewing", "talent acquisition", "sourcing"],
  "Human resources": ["human resources", "human resource management", "hr"],
  "Customer support": ["customer support", "customer service", "customer care"],
  "Project management": ["project management"],
  "Computer skills": ["computer skills", "basic computer skills", "computer literacy"],
  "Microcontrollers": ["arm microcontroller", "arduino", "raspberry pi", "microcontrollers"],
  "Embedded systems": ["embedded systems", "embedded c"],
};
const CANONICAL = new Map(Object.entries(ALIASES).flatMap(([name, forms]) => [[name.toLowerCase(), name], ...forms.map((f) => [f, name])] as [string, string][]));

const PRODUCT = /^(adobe|android|apache|apple|autodesk|aws|azure|blender|final cut|firebase|google|linux|microsoft|oracle|power|ruby|sap|spring|tally|unity|unreal|visual|zoho) /i;

export function skillOf(raw: string): string | null {
  const s = raw.replace(/\s+/g, " ").trim();
  if (s.length < 1 || s.length > 48) return null;
  const known = CANONICAL.get(s.toLowerCase());
  if (known) return known;
  const spoken = s.match(/^(\w+) Proficiency ?\((Spoken|Written)\)$/i);
  if (spoken) return `${spoken[1]} (${spoken[2].toLowerCase()})`;
  // "Lead Generation" -> "Lead generation", but product names such as "Power BI" or "Google Analytics" stay as written.
  return /^[A-Z][a-z]+( [A-Z][a-z]+)+$/.test(s) && !PRODUCT.test(s) ? s[0] + s.slice(1).toLowerCase() : s;
}

const LANGUAGE = /\((spoken|written)\)$/;
export const skillKind = (skill: string): SkillKind => {
  const s = skill.toLowerCase();
  return LANGUAGE.test(s) || WORKPLACE.test(s) ? "workplace" : "job";
};

const CITY: Record<string, string> = { Bangalore: "Bengaluru", Gurgaon: "Gurugram", "Work from home": "Remote", "New Delhi": "Delhi", Bombay: "Mumbai", Calcutta: "Kolkata" };
export const cityOf = (raw: string) => {
  const c = raw.replace(/\(.*?\)/g, "").trim();
  return CITY[c] ?? c;
};

// Words that are skills as a tag but noise inside a sentence ("work with the sales team").
const TOO_GENERAL = /^(sales|marketing|operations|management|finance|human resources|recruitment|customer support|strategy|teaching|branding|investing|accounting|research|automation|consulting|c \/ c\+\+|word|data entry)$/i;

// Product names that are also everyday words count only as names: "MS Excel", not "you will excel" or "Excel in your career".
const EVERYDAY = /^(excel|react|tally|node|illustrator|canva|git|revit|express)$/;

export function textSkills(text: string, vocabulary: string[]): string[] {
  const names = new Set([...vocabulary, ...Object.keys(ALIASES)].filter((n) => !TOO_GENERAL.test(n)));
  const haystack = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}+#./&-]+/gu, " ").replace(/[.]+(\s|$)/g, " ")} `;
  return [...names].filter((name) =>
    [name.toLowerCase(), ...(ALIASES[name] ?? [])].some((form) => EVERYDAY.test(form) ? new RegExp(`\\b${form[0].toUpperCase()}${form.slice(1)}\\b(?! (in|at|as|to|your)\\b)`).test(text) : form.length > 1 && haystack.includes(` ${form.replace(/[^\p{L}\p{N}+#./&-]+/gu, " ").trim()} `)),
  );
}
