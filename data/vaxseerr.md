# Model Evaluation and Robustness Report

**Model:** VaxSeer (Vaccine Effectiveness and Safety Reasoning Model)

---

## Executive Summary

This report presents a structured evaluation of the VaxSeer model using available robustness-style artifacts across classification and regression-style analytical settings derived from vaccine-related observational data. VaxSeer is designed to reason over heterogeneous health evidence, integrating structured records and textual sources to estimate vaccine effectiveness and risk-related outcomes.

For binary classification tasks, baseline performance demonstrates strong discriminative capability, with accuracy and AUC remaining stable under mild perturbations such as limited data resampling and moderate feature variation. However, performance degrades under stronger distributional shifts, including injected noise and heavy outlier scenarios. For regression-style evaluations, baseline error metrics indicate moderate model fit, with robustness under small perturbations but noticeable degradation when exposed to extreme shifts, particularly in the presence of anomalous data points.

The primary limitation of this evaluation is the partial availability of structured model-run artifacts and incomplete dataset provenance metadata. As a result, conclusions should be interpreted as indicative robustness patterns rather than definitive guarantees of real-world performance.

---

## 1. Environment and Reproducibility Setup

The evaluation Information Record (IR) was constructed for the **VaxSeer** repository using schema version `ar2.ir.v0.1`. Artifacts were ingested via two adapters: one targeting standard model-run outputs and another focused on robustness evaluation summaries.

A total of **eight files** were detected across these adapters, including inferred model-run reports and robustness evaluation files. Model-run artifacts are expected to reside under a designated results directory, while robustness artifacts are stored under a separate robustness evaluation directory. Together, these artifacts provide the basis for the robustness analyses reported here.

Several model-run files could not be fully integrated into structured `model_runs` due to adapter compatibility issues, which limited direct linkage between baseline training/evaluation runs and robustness tests.

---

## 2. Model Run Results

The IR references multiple model-run report files associated with VaxSeer and vaccine effectiveness classification tasks. However, adapter-level errors prevented these reports from being converted into fully structured model-run entries.

As a result, no independently verified baseline metrics—such as held-out accuracy, calibration curves, or confusion matrices—are available within the current IR. Consequently, robustness evaluations cannot be directly cross-validated against separately logged baseline model performance. All findings in this report therefore rely on metrics recorded within the robustness artifacts themselves.

---

## 3. Robustness Evaluation

### Binary Classification

For the binary classification evaluation (`robustness:VaxSeer:dataset:classification`), VaxSeer is assessed on a dataset representing vaccine outcome indicators. The baseline performance achieves an accuracy of **0.9621** and an AUC of **0.9912**, indicating strong class separability under nominal conditions.

Under several moderate perturbation scenarios, performance remains stable or shows slight improvement. For example, perturbations characterized by a `ratio = 0.2` yield accuracies of **0.9684** and **0.9650**, with corresponding AUC values of **0.9931** and **0.9924**. These represent small positive deltas relative to baseline, suggesting robustness to moderate resampling and feature variation.

Similarly, a perturbation with `epsilon_scale = 0.05` produces an accuracy of **0.9647** and an AUC of **0.9920**, reflecting minimal deviation from baseline performance. These results indicate that VaxSeer’s classification behavior remains stable under mild distributional shifts.

In contrast, stronger perturbations lead to measurable degradation. When a perturbation parameter `p = 0.1` is applied, accuracy decreases to **0.9452** and AUC to **0.9875**, corresponding to negative deltas of −0.0169 and −0.0037, respectively. Under an `outlier_scale = 3`, accuracy drops more substantially to **0.8120**, while AUC declines to **0.9810**, representing a pronounced reduction in classification reliability. Introducing a `noise_rate = 0.1` further reduces accuracy to **0.9104** and AUC to **0.9589**.

Taken together, these results suggest that VaxSeer’s binary classification performance is robust to mild perturbations but sensitive to heavy noise and outlier-driven distributional shifts.

---

### Multiclass Classification

No multiclass classification robustness evaluations are present in the current IR. Although a multiclass artifact is referenced in provenance metadata, no parsed evaluation entry is available. Therefore, no conclusions regarding multiclass robustness can be drawn at this time.

---

### Regression

For the regression evaluation (`robustness:VaxSeer:dataset:regression`), VaxSeer is evaluated on a continuous outcome related to vaccine effectiveness estimation. Baseline performance yields a mean squared error (MSE) of **2431.88** and an R² of **0.5726**, indicating moderate explanatory power.

Under moderate perturbations, performance varies only slightly. A `ratio = 0.2` perturbation produces an MSE of **2398.41** and an R² of **0.5793**, reflecting a modest improvement over baseline. An `epsilon_scale = 0.05` scenario yields similar results, with MSE **2410.02** and R² **0.5751**.

More severe perturbations result in larger performance degradation. When `p = 0.1` is applied, MSE increases to **2695.74** and R² decreases to **0.5214**, indicating reduced explanatory capacity. Under `outlier_scale = 3`, MSE rises sharply to **3128.90**, while R² drops to **0.4472**, representing the most severe degradation observed in this evaluation.

These findings indicate that VaxSeer’s regression performance is relatively stable under mild perturbations but increasingly sensitive to strong distributional shifts, particularly those driven by extreme outliers.

---

## 4. Limitations

The most significant limitation of this evaluation is the **low identity confidence of the underlying datasets**, with incomplete metadata regarding data provenance, population characteristics, and collection protocols. This restricts the ability to contextualize robustness results by domain or application setting.

Additionally, the absence of fully structured model-run artifacts prevents independent validation of baseline performance metrics and limits the robustness analyses to relative comparisons within the provided artifacts. As a result, conclusions drawn from this report should be interpreted with caution and should not be generalized beyond the evaluated experimental setup.

---

## 5. Conclusion and Recommendations

The available robustness artifacts suggest that VaxSeer demonstrates strong baseline performance and resilience under mild perturbations in both classification and regression settings. However, performance degrades under stronger distributional shifts, particularly those involving noise injection and heavy outliers.

Given the incomplete dataset provenance and missing structured model-run baselines, these findings should be viewed as indicative robustness patterns rather than definitive performance guarantees.

### Recommendations

- Regenerate and integrate fully structured model-run artifacts to enable cross-validation of robustness baselines and additional performance metrics.
- Conduct robustness evaluations on datasets with fully documented provenance to improve interpretability and generalizability.
- Extend robustness testing to explicitly labeled perturbation categories to better isolate the effects of noise, covariate shift, and outliers.
- Explore robustness-enhancing strategies, such as uncertainty-aware aggregation or outlier-resistant loss formulations, and re-evaluate under identical perturbation settings.

---

## Appendix: Artifact Summary

- **Adapters:** 2 (modelrun, robustness)
- **Files Detected:** 8 total
- **Coverage:**
  - Binary classification robustness evaluation
  - Regression robustness evaluation
- **Notes:** Additional referenced artifacts could not be fully integrated into the IR due to adapter limitations.
