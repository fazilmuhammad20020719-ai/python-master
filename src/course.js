// The course outline: 9 stages, 38 lessons. Lesson text lives in public/lessons/<id>.md
export const STAGES = [
  { name: 'Python basics', short: 'Basics', about: 'Install Python, then learn values, variables, input and the operators every program uses.', lessons: [
    ['setup', 'Setup and your first program', 'Install Python and VS Code, run files, print(), comments', 30],
    ['variables', 'Variables and data types', 'int, float, str, bool, None, type(), naming rules', 35],
    ['input', 'Input and type conversion', 'input(), int(), float(), str(), handling bad values', 30],
    ['operators', 'Operators', 'Arithmetic, comparison, logical, assignment, precedence', 35],
    ['strings', 'Strings in depth', 'Indexing, slicing, methods, f-string formatting, escapes', 50]] },
  { name: 'Control flow', short: 'Control', about: 'Make decisions and repeat work: the heart of every automation.', lessons: [
    ['conditionals', 'Conditions: if, elif, else, match', 'Comparisons, truthiness, nested and chained conditions, match', 45],
    ['loops', 'Loops: for, while, range', 'for, while, range, break, continue, enumerate, zip, nested loops', 55]] },
  { name: 'Data structures', short: 'Data', about: 'Store and organise many values. JSON from every API is made of these.', lessons: [
    ['lists', 'Lists', 'Create, index, slice, add, remove, sort, copy, nested lists', 50],
    ['tuples-sets', 'Tuples and sets', 'Immutable tuples, unpacking, sets and set maths', 35],
    ['dicts', 'Dictionaries', 'Keys and values, get(), loops, nested data, JSON shape', 55],
    ['comprehensions', 'Comprehensions', 'List, dict and set comprehensions with filters', 35]] },
  { name: 'Functions', short: 'Functions', about: 'Package code into reusable, testable pieces.', lessons: [
    ['functions', 'Functions', 'def, parameters, return, defaults, keywords, scope, docstrings', 50],
    ['functions-advanced', 'Advanced functions', '*args, **kwargs, lambda, sorted key, map, filter, recursion', 45]] },
  { name: 'Reliable programs', short: 'Reliable', about: 'Handle errors, read and write files, use packages and the standard library.', lessons: [
    ['errors', 'Errors and exceptions', 'try, except, else, finally, raise, custom exceptions', 40],
    ['files', 'Files: text, CSV, JSON', 'open(), with, csv, json, pathlib, folders', 50],
    ['modules', 'Modules, pip and venv', 'import, your own modules, __name__, pip, virtual environments', 35],
    ['stdlib', 'Standard library toolkit', 'datetime, collections, itertools, random, math, os, sys', 45],
    ['regex', 'Regular expressions', 'Patterns, search, findall, groups, sub, extracting data', 45]] },
  { name: 'Object-oriented and advanced', short: 'Advanced', about: 'Classes, generators, decorators and professional code quality.', lessons: [
    ['oop', 'Classes and objects', 'class, __init__, self, attributes, methods', 45],
    ['oop-advanced', 'Inheritance and dataclasses', 'Inheritance, super(), dunder methods, @property, dataclasses', 55],
    ['generators', 'Iterators and generators', 'iter(), next(), yield, generator expressions, lazy data', 35],
    ['decorators', 'Decorators and context managers', 'Functions as values, closures, @decorators, with blocks', 45],
    ['quality', 'Type hints, testing and logging', 'Type hints, assert, pytest, debugging, logging', 45]] },
  { name: 'Automation with Python', short: 'Automate', about: 'APIs, data files, scraping, email, schedules and web services.', lessons: [
    ['git-env', 'Git, GitHub and secrets', 'git basics, .gitignore, .env files, project layout', 35],
    ['apis', 'Working with APIs and JSON', 'HTTP, requests, status codes, headers, auth, pagination', 55],
    ['pandas', 'Data with pandas and Excel', 'DataFrames, filtering, grouping, cleaning, Excel files', 55],
    ['web-email', 'Scraping, email, bots, schedules', 'BeautifulSoup, smtplib, Telegram bots, schedule, cron', 50],
    ['async-fastapi', 'Async, FastAPI and webhooks', 'async and await, FastAPI endpoints, Pydantic, webhooks', 55]] },
  { name: 'AI automation', short: 'AI', about: 'Use LLMs like Claude to build assistants, agents and document search.', lessons: [
    ['llm-apis', 'Calling LLM APIs (Claude)', 'Messages API, system prompts, tokens, structured JSON output', 50],
    ['agents', 'Tool calling and AI agents', 'Tools, the agent loop, guardrails, MCP', 55],
    ['rag', 'RAG over your documents', 'Chunking, embeddings, similarity search, grounded answers', 50],
    ['capstone', 'Capstone: AI email assistant', 'Plan, build and deploy a full portfolio project', 90]] },
  { name: 'AI agent engineering', short: 'Agents', about: 'Prompt engineering, chatbots, LangChain, LlamaIndex, LangGraph, multi-agent teams, A2A and your own MCP servers.', lessons: [
    ['prompting', 'Prompt engineering', 'Prompt structure, few-shot, reasoning and effort, structured output, chaining, evals', 60],
    ['chatbots', 'Build a chatbot', 'History and memory, streaming, sessions, web and Telegram bots, hand-off', 60],
    ['frameworks', 'LangChain and LlamaIndex', 'Pipes (LCEL), structured output, tools and agents, document indexes and query engines', 60],
    ['langgraph', 'LangGraph: agents as graphs', 'State, nodes, edges, routing, loops, memory, human approval', 65],
    ['multi-agent', 'Multi-agent systems, CrewAI and A2A', 'Agent patterns, orchestrator and workers, critic loops, CrewAI crews, the A2A protocol', 65],
    ['mcp-server', 'Build your own MCP server', 'Tools, resources, prompts, FastMCP, Claude Desktop, Google Sheets, security', 70]] },
];

export const LESSONS = [];
STAGES.forEach((s, si) => s.lessons.forEach(([id, title, desc, min]) => LESSONS.push({ id, title, desc, min, si })));
export const BY_ID = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const CHEATSHEET = { id: 'cheatsheet', title: 'Python cheat sheet', desc: 'All the syntax on one page', icon: '≡' };
export const ERRORS = { id: 'error-types', title: 'Python error types', desc: 'Every common error explained with examples: SyntaxError, TypeError, KeyError, traceback', icon: '!' };
// Reference pages: not part of the numbered course
export const REFS = { [CHEATSHEET.id]: CHEATSHEET, [ERRORS.id]: ERRORS };
