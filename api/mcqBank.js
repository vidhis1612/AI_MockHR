const behavioralMcqs = [
    {
        id: "behavioral-1",
        question: "Which approach is strongest when answering a behavioral interview question about a difficult project?",
        options: [
            "Give only the final result and skip what you personally did",
            "Use a clear situation, action, and result with specific ownership",
            "Explain why the problem was mostly someone else's fault",
            "Give a very general answer that could apply to any project",
        ],
        correctIndex: 1,
    },
    {
        id: "behavioral-2",
        question: "A teammate strongly disagrees with your technical approach. What is the best first response?",
        options: [
            "Ignore the teammate and implement your approach",
            "Escalate immediately without discussing the disagreement",
            "Understand their reasoning, compare evidence, and agree on a decision process",
            "Ask the manager to choose without discussing the technical trade-off",
        ],
        correctIndex: 2,
    },
    {
        id: "behavioral-3",
        question: "You receive feedback that your work is technically correct but difficult for others to understand. What is the strongest response?",
        options: [
            "Reject the feedback because the code works",
            "Ask for examples, improve clarity, and check whether the change helped",
            "Stop explaining your work to teammates",
            "Only change the work if the manager repeats the feedback",
        ],
        correctIndex: 1,
    },
    {
        id: "behavioral-4",
        question: "Two important tasks have the same deadline. What should you do first?",
        options: [
            "Start whichever task looks easier",
            "Work on both randomly until one is finished",
            "Clarify impact and urgency, then agree on priorities with the relevant stakeholder",
            "Wait until the deadline is close before deciding",
        ],
        correctIndex: 2,
    },
    {
        id: "behavioral-5",
        question: "What is the strongest way to describe a mistake during an interview?",
        options: [
            "Avoid mentioning it because mistakes look unprofessional",
            "Blame the circumstances so the mistake is not associated with you",
            "Explain what happened, your responsibility, what you learned, and what changed afterward",
            "Describe only the positive outcome and leave out the mistake",
        ],
        correctIndex: 2,
    },
    {
        id: "behavioral-6",
        question: "When learning an unfamiliar technology for a project, which approach is most effective?",
        options: [
            "Read documentation indefinitely before trying anything",
            "Copy an example without understanding it",
            "Define the goal, learn the relevant fundamentals, build a small proof of concept, and iterate",
            "Wait for someone else to become an expert first",
        ],
        correctIndex: 2,
    },
];

const technicalMcqs = {
    "Software Developer": [
        {
            id: "software-developer-1",
            question: "Which OOP concept hides an object's internal state and exposes controlled access through methods or properties?",
            options: ["Inheritance", "Encapsulation", "Polymorphism", "Recursion"],
            correctIndex: 1,
        },
        {
            id: "software-developer-2",
            question: "What is the average time complexity of binary search on a sorted array?",
            options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
            correctIndex: 1,
        },
        {
            id: "software-developer-3",
            question: "Which HTTP status code normally indicates that a requested resource was not found?",
            options: ["200", "301", "404", "500"],
            correctIndex: 2,
        },
        {
            id: "software-developer-4",
            question: "Which data structure follows the Last In, First Out (LIFO) principle?",
            options: ["Queue", "Stack", "Heap", "Graph"],
            correctIndex: 1,
        },
    ],
    "Frontend Developer": [
        {
            id: "frontend-developer-1",
            question: "What does the DOM represent in a web browser?",
            options: ["The database schema", "The document as a tree of objects", "The CSS compiler", "The HTTP request cache"],
            correctIndex: 1,
        },
        {
            id: "frontend-developer-2",
            question: "Which CSS layout system is designed primarily for one-dimensional row or column layouts?",
            options: ["Flexbox", "Float", "Position absolute", "Table layout"],
            correctIndex: 0,
        },
        {
            id: "frontend-developer-3",
            question: "In React, why are stable keys used when rendering a list?",
            options: ["To encrypt the list", "To help React identify which list items changed", "To make CSS load faster", "To prevent all state updates"],
            correctIndex: 1,
        },
        {
            id: "frontend-developer-4",
            question: "Which JavaScript keyword declares a block-scoped variable that cannot be reassigned?",
            options: ["var", "let", "const", "static"],
            correctIndex: 2,
        },
    ],
    "Backend Developer": [
        {
            id: "backend-developer-1",
            question: "Which HTTP method is normally used to retrieve a resource without changing it?",
            options: ["GET", "POST", "PATCH", "DELETE"],
            correctIndex: 0,
        },
        {
            id: "backend-developer-2",
            question: "What is the primary purpose of a database index?",
            options: ["To encrypt every row", "To speed up suitable queries", "To replace backups", "To guarantee every query is O(1)"],
            correctIndex: 1,
        },
        {
            id: "backend-developer-3",
            question: "What does a JWT commonly contain?",
            options: ["Only a database password", "A signed set of claims", "A compiled backend binary", "A SQL table definition"],
            correctIndex: 1,
        },
        {
            id: "backend-developer-4",
            question: "What is a common reason to use caching in a backend service?",
            options: ["To eliminate the need for authentication", "To reduce repeated expensive work or data access", "To guarantee zero downtime", "To replace the database permanently"],
            correctIndex: 1,
        },
    ],
    "Data Analyst": [
        {
            id: "data-analyst-1",
            question: "Which measure is usually less affected by a single extreme outlier?",
            options: ["Mean", "Median", "Variance", "Range"],
            correctIndex: 1,
        },
        {
            id: "data-analyst-2",
            question: "What does a LEFT JOIN return?",
            options: ["Only matching rows from both tables", "All rows from the right table only", "All rows from the left table plus matching right-side rows", "Only rows with NULL values"],
            correctIndex: 2,
        },
        {
            id: "data-analyst-3",
            question: "Which SQL clause groups rows so aggregate functions such as COUNT can be calculated per group?",
            options: ["ORDER BY", "GROUP BY", "WHERE", "LIMIT"],
            correctIndex: 1,
        },
        {
            id: "data-analyst-4",
            question: "What is a reasonable first step when a dataset contains missing values?",
            options: ["Delete the entire dataset", "Understand the missingness and its impact before choosing a treatment", "Replace every value with zero automatically", "Ignore the missing values in every analysis"],
            correctIndex: 1,
        },
    ],
    "Data Scientist": [
        {
            id: "data-scientist-1",
            question: "What is overfitting?",
            options: ["A model that performs well on training data but poorly on unseen data", "A model that has no parameters", "A model that always predicts the mean", "A dataset with no features"],
            correctIndex: 0,
        },
        {
            id: "data-scientist-2",
            question: "Which metric is especially useful when false positives are costly and you want to measure the correctness of positive predictions?",
            options: ["Precision", "Recall", "Mean squared error", "R-squared"],
            correctIndex: 0,
        },
        {
            id: "data-scientist-3",
            question: "What is the main purpose of cross-validation?",
            options: ["To increase the number of labels", "To estimate how a model generalizes using multiple train/validation splits", "To remove every outlier", "To guarantee a model is unbiased"],
            correctIndex: 1,
        },
        {
            id: "data-scientist-4",
            question: "Which situation is an example of data leakage?",
            options: ["Using training data to fit a model", "Using information during training that would not be available at prediction time", "Normalizing numerical features", "Splitting data into train and test sets"],
            correctIndex: 1,
        },
    ],
    "AI/ML Engineer": [
        {
            id: "ai-ml-engineer-1",
            question: "What is gradient descent primarily used for in machine learning?",
            options: ["Sorting a dataset", "Optimizing model parameters by reducing a loss function", "Encrypting model weights", "Creating database indexes"],
            correctIndex: 1,
        },
        {
            id: "ai-ml-engineer-2",
            question: "What is the main purpose of an embedding?",
            options: ["To represent discrete or complex information as useful numerical vectors", "To replace every database table", "To compress an image into a ZIP file", "To guarantee a model is accurate"],
            correctIndex: 0,
        },
        {
            id: "ai-ml-engineer-3",
            question: "Which practice helps reduce the risk of training on information from the future?",
            options: ["Randomly mixing future labels into features", "Using a time-aware split when the data is temporal", "Evaluating only on the training set", "Increasing the learning rate indefinitely"],
            correctIndex: 1,
        },
        {
            id: "ai-ml-engineer-4",
            question: "In a transformer, what does self-attention primarily allow the model to do?",
            options: ["Process only one token in isolation", "Relate different positions in the input when forming representations", "Remove all context from the input", "Replace model training with a database query"],
            correctIndex: 1,
        },
    ],
};

export const getMcqsForInterview = ({ jobRole, interviewType }) => {
    const technical = technicalMcqs[jobRole] || technicalMcqs["Software Developer"];
    const type = String(interviewType || "Mixed Interview");

    if (type === "HR Interview") {
        return behavioralMcqs.slice(0, 4);
    }

    if (type === "Technical Interview") {
        return technical.slice(0, 4);
    }

    return [
        technical[0],
        behavioralMcqs[1],
        technical[1],
        behavioralMcqs[3],
    ];
};

export const getMcqById = (id) => {
    const all = [
        ...behavioralMcqs,
        ...Object.values(technicalMcqs).flat(),
    ];

    return all.find((item) => item.id === id) || null;
};

export default getMcqsForInterview;
