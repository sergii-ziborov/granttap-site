export const body = String.raw`
A coding agent dropped into an unfamiliar repository behaves like a new colleague on their first morning. It opens files almost at random, searches for names it guesses, and builds a picture of the codebase one read at a time. That works for small projects. In a large one, the agent spends much of its context on orientation, and the picture it builds is still incomplete: it finds the function it was asked to change but not the three places that call it.

Static analysis and code maps attack that problem from the other side. Instead of the agent discovering structure by reading, a tool computes the structure once, from the source itself, and makes it available to both the agent and the person reviewing its work. This guide explains what such maps contain, how they help an agent plan a change, and where their limits are.

## What a code map is made of

At its simplest, a code map is a list of the things the code declares and the relationships between them. Files contain functions, types, classes and constants. Files import other files. Functions call functions. Modules depend on packages. A parser can extract most of this without running the program, which is why the analysis is called static.

Some maps stop at that index, which is already useful: it lets you ask where something is defined and who uses it. Others add measurements, such as the size of each file, the complexity of each function or the results of configured checks. Visual maps draw the result: files as blocks or towers, sized by what was measured, connected by their dependencies. The drawing is a convenience. The value is in the underlying index, which can be queried precisely.

## Why agents benefit from structure

Agents are good at reading code and weak at knowing what they have not read. Give an agent a precise answer to "which files import this module" or "which functions call this one" and it plans a change with the whole blast radius in view instead of discovering callers through failing tests. The same answer costs a fraction of the context that reading every candidate file would.

Structure also helps with the first question of any task: where should this change live? A map shows which parts of the codebase are central and heavily depended on, and which are leaves that few other parts touch. Changes at the leaves are cheap and safe; changes in the center deserve a plan, a review and broader tests. An agent that can see this distinction asks better questions before it starts editing.

## Planning a change with a map

A practical workflow looks like this. Before editing, ask the agent to locate the symbol it will change and list its direct dependents from the map, not from a text search. Ask it to classify the change: internal to one file, visible to a module, or part of a public interface. Then ask for a plan that names the files it expects to touch and the tests that cover them.

After the edit, use the same map to check the plan against reality. Did the agent touch files it did not list? Did it change a signature that has dependents it did not update? Comparing the planned blast radius with the actual diff is one of the fastest reviews you can do, and it catches the most common agent mistake in large codebases: a correct local change that breaks a distant caller.

## Where static analysis stops

Static analysis sees what the code declares, not what it does at runtime. Dynamic imports, reflection, dependency injection, code generation and calls across process boundaries, such as HTTP requests between services, can hide relationships from a parser. A map can therefore be incomplete in ways that look complete. Treat a missing edge as "not found", not as "not there".

The same caution applies to measurements. A small, simple-looking function can still be wrong, and a large file can be perfectly healthy. A good map labels what it measured, when it measured it and what it could not analyse. When a measurement is missing, it should stay unknown, not be shown as zero or as passing. Tests, type checking and review remain the evidence that the code works; the map tells you where to look.

## Keep the map as fresh as the code

A map describes the code at the moment it was computed. In an active repository, especially one where agents commit many small changes a day, that moment ages quickly. A dependency added this morning will not appear in a map built last week, and a function the agent deleted may still be listed. A stale map is worse than none if nobody knows it is stale, because it answers confidently with yesterday's structure.

Treat freshness as part of the answer. Record which commit or time a map was built from, rebuild it after large merges and before a significant refactor, and ask the agent to say which version it consulted when it lists dependents. If the map and a quick text search disagree about a caller, believe neither until you have looked: the disagreement itself usually points at a dynamic call, a generated file or a stale index.

## The GrantTap code map

GrantTap includes a code map in Mesh: a 3D map of a repository in which files appear as towers. Since GrantTap 1.0.8 for iPhone and iPad, tapping a file shows all of its functions, types and constants. That full file view needs GrantTap MCP 0.8.215 or newer on the computer and GrantTap Engine 0.1.10 with Weavatrix 2.17.18, which reads every section of the file. The map is computed on your computer; the phone shows the result.

The guide's [Graph and Health chapter](/guide/graph-health) describes how to read it: the Files list to find a path or symbol, an inspector with sections, links and health, and the camera controls to fit the whole map or fly to one tower. It is explicit about the limits too. Colours depend on the selected mode, a green section does not mean its tests passed, a red one does not prove a runtime error, and an unmeasured part stays unknown. The [Engine chapter](/guide/engine) explains where Weavatrix sits, and [Mesh](/project-mesh) explains how a project binds repositories so that the right map belongs to the right work.

## How to start

Pick one repository where an agent regularly works and generate a map of it with whatever tool fits your stack. Spend ten minutes looking at it yourself: which areas are central, which are isolated, which surprised you. Then make the map part of the agent's routine: before a change, the agent lists dependents from the map; after the change, you compare that list with the diff.

Code maps do not make agents smarter. They make the codebase legible, to the agent and to you, so that the agent spends its context on the change instead of on orientation, and so that you can review the change against its real reach rather than its diff alone.
`;
