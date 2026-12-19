/**
 * DEMO DATA
 * ---------------------------------------------------------------------------
 * Everything in this file is invented sample data used while the backend is not
 * connected. None of it comes from Hindsight. The UI shows a "Demo data" badge
 * wherever it is rendered (see services/api.js -> `isDemo`).
 *
 * The object shapes below are what the UI components expect. When the backend
 * contract is known, map the real responses to these shapes inside the adapters
 * in services/api.js so components do not need to change.
 */

const daysAgo = (n, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};

export const LANGUAGES = ['Java', 'Python', 'JavaScript', 'C++', 'Other'];

export const FRAMEWORKS = [
  'React', 'Next.js', 'Node.js', 'Express', 'FastAPI', 'Django', 'Spring Boot',
  'Maven', 'CMake', 'Vite', 'Axios',
];

/** Error history. status: 'resolved' | 'unresolved'. occurrences: times this pattern was seen. */
export const errorHistory = [
  {
    id: 'err-112', title: "TypeError: Cannot read properties of undefined (reading 'map')",
    language: 'JavaScript', framework: 'React', date: daysAgo(0, 9), status: 'resolved',
    category: 'Null reference', occurrences: 4,
    rootCause: 'The component rendered before the API response arrived, so the list was still undefined.',
    solution: 'Default the state to an empty array and render a loading state until the request completes.',
  },
  {
    id: 'err-111', title: "ModuleNotFoundError: No module named 'fastapi'",
    language: 'Python', framework: 'FastAPI', date: daysAgo(1, 16), status: 'resolved',
    category: 'Environment', occurrences: 3,
    rootCause: 'The server was started with the system Python instead of the project virtual environment.',
    solution: 'Activate .venv, reinstall requirements.txt, and start uvicorn with `python -m uvicorn`.',
  },
  {
    id: 'err-110', title: 'java.lang.NullPointerException at UserService.getProfile',
    language: 'Java', framework: 'Spring Boot', date: daysAgo(2, 11), status: 'resolved',
    category: 'Null reference', occurrences: 3,
    rootCause: 'Repository returned an empty Optional for unknown users and the result was dereferenced directly.',
    solution: 'Use `orElseThrow(UserNotFoundException::new)` and map the exception to a 404 response.',
  },
  {
    id: 'err-109', title: "CORS policy: No 'Access-Control-Allow-Origin' header is present",
    language: 'JavaScript', framework: 'Vite', date: daysAgo(3, 14), status: 'resolved',
    category: 'Networking', occurrences: 2,
    rootCause: 'The FastAPI backend had no CORS middleware for the Vite dev origin.',
    solution: 'Add CORSMiddleware with allow_origins=["http://localhost:5173"] on the backend.',
  },
  {
    id: 'err-108', title: "undefined reference to `vtable for Shape'",
    language: 'C++', framework: 'CMake', date: daysAgo(4, 18), status: 'unresolved',
    category: 'Build & config', occurrences: 1,
    rootCause: 'A virtual destructor is declared but never defined, so the linker cannot emit the vtable.',
    solution: '',
  },
  {
    id: 'err-107', title: 'connect ECONNREFUSED 127.0.0.1:5432',
    language: 'JavaScript', framework: 'Node.js', date: daysAgo(6, 10), status: 'resolved',
    category: 'Environment', occurrences: 2,
    rootCause: 'The Postgres container was not running when the API process started.',
    solution: 'Run `docker compose up -d db` and add a retry with backoff to the connection helper.',
  },
  {
    id: 'err-106', title: 'Hydration failed because the initial UI does not match what was rendered on the server',
    language: 'JavaScript', framework: 'Next.js', date: daysAgo(8, 13), status: 'unresolved',
    category: 'Rendering', occurrences: 2,
    rootCause: 'A date is formatted with the local time zone during render, which differs between server and browser.',
    solution: '',
  },
  {
    id: 'err-105', title: 'pydantic ValidationError: field required (type=value_error.missing)',
    language: 'Python', framework: 'FastAPI', date: daysAgo(9, 15), status: 'resolved',
    category: 'Data validation', occurrences: 2,
    rootCause: 'The client sent camelCase keys while the model expected snake_case field names.',
    solution: 'Add a Pydantic alias generator (to_camel) with populate_by_name enabled.',
  },
  {
    id: 'err-104', title: 'Fatal error compiling: release version 21 not supported',
    language: 'Java', framework: 'Maven', date: daysAgo(12, 9), status: 'resolved',
    category: 'Build & config', occurrences: 1,
    rootCause: 'Maven was running on JDK 17 while pom.xml targeted release 21.',
    solution: 'Point JAVA_HOME at JDK 21 and set maven.compiler.release to 21.',
  },
  {
    id: 'err-103', title: 'Segmentation fault (core dumped)',
    language: 'C++', framework: 'Other', date: daysAgo(15, 17), status: 'unresolved',
    category: 'Memory management', occurrences: 1,
    rootCause: 'Likely a dangling pointer after a vector reallocation. Not confirmed.',
    solution: '',
  },
  {
    id: 'err-102', title: 'AxiosError: Network Error',
    language: 'JavaScript', framework: 'Axios', date: daysAgo(18, 12), status: 'resolved',
    category: 'Networking', occurrences: 3,
    rootCause: 'The base URL pointed at https while the local backend only served http.',
    solution: 'Read the base URL from VITE_API_BASE_URL and use http://localhost:8000 in development.',
  },
  {
    id: 'err-101', title: "SyntaxError: Unexpected token '<', \"<!doctype \"... is not valid JSON",
    language: 'JavaScript', framework: 'React', date: daysAgo(24, 11), status: 'resolved',
    category: 'Networking', occurrences: 2,
    rootCause: 'The request hit the dev server instead of the API, which returned the HTML index page.',
    solution: 'Fix the API path and check the response content type before parsing.',
  },
];

/** Top-level dashboard numbers (demo). */
export const dashboardStats = {
  totalAnalyzed: 86,
  resolved: 64,
  recurring: 17,
  solutionsRemembered: 61,
  deltas: { totalAnalyzed: '+9 this week', resolved: '74% resolution rate', recurring: '5 seen this month', solutionsRemembered: '+6 this week' },
};

/** Resolved issues for the Knowledge Base. */
export const knowledgeBase = [
  {
    id: 'kb-1', title: "Cannot read properties of undefined (reading 'map')", category: 'Null reference', language: 'JavaScript',
    rootCause: 'State is read before the async data has loaded.',
    solution: 'Initialise state with an empty array, guard with `data?.items ?? []`, and show a loading state.',
    timesUsed: 7,
  },
  {
    id: 'kb-2', title: "ModuleNotFoundError: No module named 'fastapi'", category: 'Environment', language: 'Python',
    rootCause: 'Interpreter is not the one that has the dependencies installed.',
    solution: 'Activate the project virtual environment, run `pip install -r requirements.txt`, and launch with `python -m uvicorn`.',
    timesUsed: 5,
  },
  {
    id: 'kb-3', title: 'NullPointerException when loading a user profile', category: 'Null reference', language: 'Java',
    rootCause: 'Optional from the repository is dereferenced without a presence check.',
    solution: 'Use `orElseThrow` with a domain exception and translate it into a 404 in a controller advice.',
    timesUsed: 4,
  },
  {
    id: 'kb-4', title: 'CORS blocked request from the frontend dev server', category: 'Networking', language: 'JavaScript',
    rootCause: 'Backend does not list the frontend origin as allowed.',
    solution: 'Register CORSMiddleware with the exact dev origin, and allow the needed methods and headers.',
    timesUsed: 6,
  },
  {
    id: 'kb-5', title: 'Pydantic field required when client sends camelCase', category: 'Data validation', language: 'Python',
    rootCause: 'Field names and JSON keys use different casing.',
    solution: 'Configure an alias generator and enable populate_by_name on the model config.',
    timesUsed: 3,
  },
  {
    id: 'kb-6', title: 'Maven compiler: release version not supported', category: 'Build & config', language: 'Java',
    rootCause: 'JDK on PATH is older than the release configured in pom.xml.',
    solution: 'Set JAVA_HOME to the matching JDK and keep maven.compiler.release in sync.',
    timesUsed: 2,
  },
  {
    id: 'kb-7', title: 'ECONNREFUSED when connecting to the database', category: 'Environment', language: 'JavaScript',
    rootCause: 'Database service is not running or not ready yet.',
    solution: 'Start the service, then add connection retries with exponential backoff on boot.',
    timesUsed: 4,
  },
  {
    id: 'kb-8', title: 'JSON parse error caused by an HTML response', category: 'Networking', language: 'JavaScript',
    rootCause: 'Request URL resolved to the SPA index page, not the API.',
    solution: 'Verify the API base URL and path, and check `content-type` before calling `.json()`.',
    timesUsed: 3,
  },
];

export const KB_CATEGORIES = ['Null reference', 'Environment', 'Networking', 'Build & config', 'Data validation', 'Rendering', 'Memory management'];

/** Memory insights page (demo). */
export const memoryInsights = {
  stats: { retained: 128, recalled: 47, successfulSolutions: 61, reflections: 19 },
  categories: [
    { name: 'Null reference', count: 24 },
    { name: 'Networking', count: 21 },
    { name: 'Environment', count: 18 },
    { name: 'Build & config', count: 12 },
    { name: 'Data validation', count: 8 },
    { name: 'Rendering', count: 3 },
  ],
  weeklyActivity: [
    { label: 'Mon', retained: 4, recalled: 2 },
    { label: 'Tue', retained: 6, recalled: 3 },
    { label: 'Wed', retained: 3, recalled: 5 },
    { label: 'Thu', retained: 7, recalled: 4 },
    { label: 'Fri', retained: 5, recalled: 6 },
    { label: 'Sat', retained: 1, recalled: 1 },
    { label: 'Sun', retained: 2, recalled: 2 },
  ],
  languageSplit: [
    { name: 'JavaScript', count: 52 },
    { name: 'Python', count: 31 },
    { name: 'Java', count: 18 },
    { name: 'C++', count: 9 },
  ],
  successfulSolutions: [
    { id: 's1', title: 'Default state to [] and show a loading state', matches: 7, language: 'JavaScript' },
    { id: 's2', title: 'Run the app inside the project virtual environment', matches: 5, language: 'Python' },
    { id: 's3', title: 'Allow the dev origin with CORSMiddleware', matches: 6, language: 'JavaScript' },
  ],
  patterns: [
    { id: 'p1', title: 'Data is used before it has loaded', detail: 'Four errors in React components traced back to reading async state on the first render.', occurrences: 4, languages: ['JavaScript'] },
    { id: 'p2', title: 'Wrong interpreter or JDK on PATH', detail: 'Environment mismatches caused import and compiler errors in both Python and Java projects.', occurrences: 4, languages: ['Python', 'Java'] },
    { id: 'p3', title: 'Frontend cannot reach the API', detail: 'CORS, base URL and wrong path issues keep returning between the frontend and FastAPI.', occurrences: 5, languages: ['JavaScript'] },
  ],
  preferences: [
    { id: 'pr1', label: 'Fix format', value: 'Short steps with a code example' },
    { id: 'pr2', label: 'Main stack', value: 'React + FastAPI' },
    { id: 'pr3', label: 'Python tooling', value: 'venv with pip, not conda' },
    { id: 'pr4', label: 'Java build tool', value: 'Maven' },
  ],
  timeline: [
    { id: 't1', type: 'retained', text: "Retained a new error: TypeError reading 'map' of undefined", time: daysAgo(0, 9) },
    { id: 't2', type: 'recalled', text: 'Recalled 2 similar errors from earlier React sessions', time: daysAgo(0, 9) },
    { id: 't3', type: 'successful', text: 'Marked successful: default state to an empty array', time: daysAgo(0, 10) },
    { id: 't4', type: 'reflected', text: 'Reflected on 4 null-reference errors and noted a shared cause', time: daysAgo(1, 17) },
    { id: 't5', type: 'retained', text: "Retained a new error: No module named 'fastapi'", time: daysAgo(1, 16) },
    { id: 't6', type: 'recalled', text: 'Recalled a virtual environment fix from 2 weeks ago', time: daysAgo(1, 16) },
    { id: 't7', type: 'successful', text: 'Marked successful: allow the dev origin in CORSMiddleware', time: daysAgo(3, 14) },
  ],
};

/* ------------------------------ Analysis results ------------------------------ */

const similarFromHistory = (ids) =>
  ids.map((id, i) => {
    const e = errorHistory.find((x) => x.id === id);
    return { id: e.id, title: e.title, date: e.date, similarity: [0.92, 0.81, 0.7][i] ?? 0.65, status: e.status };
  });

const previousSolutions = (ids) =>
  ids.map((id) => {
    const e = errorHistory.find((x) => x.id === id);
    return { id: e.id, title: e.title, solution: e.solution, date: e.date };
  });

const TEMPLATES = {
  jsUndefined: {
    summary: 'A property is read on a value that is undefined, most likely a list that has not loaded yet.',
    rootCause: 'The component renders before the asynchronous data is available, so `.map` is called on `undefined`.',
    explanation:
      'On the first render, state that is filled by a network request still holds its initial value. If that value is undefined, any property access or array method on it throws. The error disappears after the request finishes, but by then the render has already crashed.',
    steps: [
      'Initialise the state with an empty array instead of leaving it undefined.',
      'Render a loading indicator while the request is in flight.',
      'Guard the render with optional chaining, for example `items?.map(...)`.',
      'Handle the failed request so the list does not stay undefined after an error.',
    ],
    code: {
      language: 'jsx',
      caption: 'Safe default state and loading guard',
      snippet: `const [items, setItems] = useState([]);\nconst [loading, setLoading] = useState(true);\n\nuseEffect(() => {\n  api.getItems()\n    .then((res) => setItems(res.data ?? []))\n    .finally(() => setLoading(false));\n}, []);\n\nif (loading) return <Spinner />;\nreturn items.map((item) => <Row key={item.id} {...item} />);`,
    },
    similar: ['err-112', 'err-101'],
    previous: ['err-112'],
  },
  pyModule: {
    summary: 'Python cannot import a package, so it is probably not installed in the interpreter that is running.',
    rootCause: 'The process uses a different Python environment from the one where the dependency was installed.',
    explanation:
      'Each Python interpreter has its own site-packages. Installing a package with one `pip` and running code with another interpreter produces this error even though the package exists on the machine.',
    steps: [
      'Check which interpreter runs the code with `which python` (or `where python` on Windows).',
      'Activate the project virtual environment.',
      'Install the dependencies with `python -m pip install -r requirements.txt`.',
      'Start the app with `python -m <tool>` so the same interpreter is used.',
    ],
    code: {
      language: 'bash',
      caption: 'Reinstall inside the project environment',
      snippet: `source .venv/bin/activate\npython -m pip install -r requirements.txt\npython -m uvicorn main:app --reload`,
    },
    similar: ['err-111', 'err-104'],
    previous: ['err-111'],
  },
  javaNpe: {
    summary: 'A null reference is dereferenced, likely an empty lookup result that is used without a check.',
    rootCause: 'A repository or service method can return nothing, and the caller uses the value directly.',
    explanation:
      'The stack trace points to the line where a method is called on a null value. In lookup code this usually means the record was not found and the empty result was never handled.',
    steps: [
      'Open the first line of your own code in the stack trace and find the dereferenced variable.',
      'Return `Optional` from the lookup and handle the empty case explicitly.',
      'Throw a domain exception when the record must exist.',
      'Map that exception to a 404 response in a controller advice.',
    ],
    code: {
      language: 'java',
      caption: 'Handle the empty Optional',
      snippet: `User user = userRepository.findById(id)\n    .orElseThrow(() -> new UserNotFoundException(id));\n\nreturn profileMapper.toDto(user);`,
    },
    similar: ['err-110'],
    previous: ['err-110'],
  },
  generic: {
    summary: 'The error message points to a problem that needs a closer look at the failing line and its inputs.',
    rootCause: 'Not enough information to name one cause. The most common sources are unexpected input, a missing dependency, or a configuration mismatch.',
    explanation:
      'Start from the first line of the log that references your own code, not the library internals. Compare the values at that point with what the code expects, then confirm the environment matches the project setup.',
    steps: [
      'Reproduce the error and copy the full log from the first error line.',
      'Find the first stack frame in your own code and inspect the values used there.',
      'Check versions of the runtime and dependencies against the project configuration.',
      'Reduce the failing case to the smallest snippet that still fails, then retry the fix.',
    ],
    code: null,
    similar: ['err-105'],
    previous: [],
  },
};

export function buildMockAnalysis({ language, framework, message }) {
  const text = `${message} ${language} ${framework}`.toLowerCase();
  let key = 'generic';
  if (/cannot read propert|undefined/.test(text)) key = 'jsUndefined';
  else if (/modulenotfound|no module named/.test(text)) key = 'pyModule';
  else if (/nullpointer/.test(text)) key = 'javaNpe';

  const t = TEMPLATES[key];
  const similarErrors = similarFromHistory(t.similar);
  const previous = previousSolutions(t.previous);
  return {
    id: `analysis-${Date.now()}`,
    summary: t.summary,
    rootCause: t.rootCause,
    explanation: t.explanation,
    steps: t.steps,
    code: t.code,
    similarErrors,
    previousSolutions: previous,
    usedMemory: similarErrors.length > 0 && previous.length > 0,
  };
}

/* --------------------------------- Chat --------------------------------- */

export const chatSuggestions = [
  'Why did this happen again?',
  'Show me a smaller example',
  'How do I prevent this in future?',
];

export function buildMockChatReply(question) {
  const q = question.toLowerCase();
  if (/again|before|previous|last time|history|remember/.test(q)) {
    return {
      content:
        'You have hit this pattern before. Both earlier cases came from using data before it was ready, and the fix that worked each time was a safe default plus a loading state.',
      recalled: [
        { id: 'err-112', title: "TypeError: Cannot read properties of undefined (reading 'map')", date: errorHistory[0].date },
        { id: 'err-101', title: "SyntaxError: Unexpected token '<'", date: errorHistory[11].date },
      ],
    };
  }
  if (/prevent|avoid|future|best practice/.test(q)) {
    return {
      content:
        'Three habits help here: give every async value a typed default, keep loading and error states next to the request, and validate API responses at the boundary. Your earlier fixes also preferred short steps with a code example, so here is the shortest version: `const [items, setItems] = useState([])`.',
      recalled: [{ id: 'pref-1', title: 'Preference: short steps with a code example', date: daysAgo(10) }],
    };
  }
  return {
    content:
      'Here is a smaller version of the problem. Keep the state as an empty array, fetch in an effect, and only render the list once loading is false. If the error continues after that, paste the component and I will look at the exact line.',
    recalled: [],
  };
}
