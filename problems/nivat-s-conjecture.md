---
title: Nivat's Conjecture
topic: Low complexity subshifts
links:
  - type: Lean
    label: Lean proof on Palomar
    url: https://palomar-registry.org/entry?id=PALOMAR-2026-09-14-000003&version=1
---
Given a 2D configuration $\(x : \mathbb{Z}^2 \to A\)$ over a finite alphabet $A$, let $\(P_x(n, m)\)$ be the number of distinct $n \times m$ rectangular patterns that appear in $x$. The conjecture states that if there exist positive integers $n, m$ such that
$\(P_{x}(n,m)\le nm,\)$
then $x$ is periodic (there is a nonzero shift $\(v \in \mathbb{Z}^2\)$ such that $x(u + v) = x(u)$ for all $\(u \in \mathbb{Z}^2\))$.