export const VAXSEER_REPORT = `
# Model Evaluation and Robustness Report: VaxSeer

## Executive Summary

This report presents a structured evaluation of the VaxSeer model using available robustness-style artifacts across classification and regression-style analytical settings derived from vaccine-related observational data. VaxSeer is designed to reason over heterogeneous health evidence, integrating structured records and textual sources to estimate vaccine effectiveness and risk-related outcomes.

For binary classification tasks, baseline performance demonstrates strong discriminative capability, with accuracy and AUC remaining stable under mild perturbations such as limited data resampling and moderate feature variation. However, performance degrades under stronger distributional shifts, including injected noise and heavy outlier scenarios. For regression-style evaluations, baseline error metrics indicate moderate model fit, with robustness under small perturbations but noticeable degradation when exposed to extreme shifts, particularly in the presence of anomalous data points.

## 1. Environment and Reproducibility Setup

The evaluation Information Record (IR) was constructed for the **VaxSeer** repository using schema version ar2.ir.v0.1. Artifacts were ingested via two adapters: one targeting standard model-run outputs and another focused on robustness evaluation summaries.

A total of **eight files** were detected across these adapters. Model-run artifacts are expected to reside under a designated results directory, while robustness artifacts are stored under a separate robustness evaluation directory.

## 2. Model Run Results

The IR references multiple model-run report files associated with VaxSeer. However, adapter-level errors prevented these reports from being converted into fully structured model-run entries. Independent baseline metrics are not available; all findings rely on metrics recorded within the robustness artifacts.

## 3. Robustness Evaluation

### Binary Classification

For the binary classification evaluation (robustness:VaxSeer:dataset:classification), VaxSeer is assessed on a dataset representing vaccine outcome indicators. The baseline performance achieves an **accuracy of 0.9621** and an **AUC of 0.9912**, indicating strong class separability under nominal conditions.

Under several perturbation scenarios:
- **Mild Perturbations (ratio=0.2):** Accuracy 0.9684, AUC 0.9931. Slight improvement over baseline.
- **Moderate Perturbations (epsilon_scale=0.05):** Accuracy 0.9647, AUC 0.9920. Stable.
- **Strong Perturbations (p=0.1):** Accuracy decreases to 0.9452, AUC 0.9875.
- **Heavy Outliers (outlier_scale=3):** Accuracy drops substantially to **0.8120**, AUC 0.9810.
- **Noise Injection (noise_rate=0.1):** Accuracy 0.9104, AUC 0.9589.

Result: VaxSeer is robust to mild perturbations but sensitive to heavy noise and outlier-driven distributional shifts.

### Regression

Baseline performance yields a mean squared error (MSE) of **2431.88** and an R² of **0.5726**, indicating moderate explanatory power.
- **Mild Perturbations:** Small fluctuations (MSE ~2400).
- **Strong Outliers:** MSE rises sharply to **3128.90**, R² drops to **0.4472**.

## 4. Conclusion

The available robustness artifacts suggest that VaxSeer demonstrates strong baseline performance and resilience under mild perturbations. However, performance degrades under stronger distributional shifts, particularly those involving noise injection and heavy outliers.

Given incomplete dataset provenance, these findings should be viewed as indicative robustness patterns rather than definitive performance guarantees.
`;