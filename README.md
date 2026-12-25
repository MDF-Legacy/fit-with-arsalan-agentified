# Fit with Arsalan — agentified trainer website

Arsalan Yousuf, fitness trainer, Islamabad/Rawalpindi. Instagram @fitwitharsalan.

Agent network: `trainer_studio` (front agent `trainer_assistant`). Public files:
`agent-manifest.json`, `trainer_studio.network.json`, `links.json`.

## Linked site
This site calls the Little Oven Pizza partner network
(https://pizza.wwaw.org/little_oven_pizza) for post-workout meal questions,
only after the visitor agrees on a consent card. No personal details are sent
to the partner. A calling site's visitor also gets a card for each partner
this network asks.

The assistant answers only from live site facts: no invented prices,
credentials, dates or availability. Sample sessions are labelled demo; a
booking request is recorded in the visitor's browser only, behind a
confirmation dialog. Visitor messages and page data the assistant reads are
sent to the LLM provider the visitor picks (bring your own key). After
trying your own key, delete the saved setup and close the tab.

Other agent sites that call this network get no site tools; their assistant
points visitors to this site's page.
