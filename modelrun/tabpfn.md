Model Evaluation and Robustness Report
Executive Summary
This report evaluates the TabPFN model using robustness artifacts for one binary classification setting and one regression setting on an unnamed tabular dataset, with no directly associated model-run reports. For binary classification, baseline accuracy and AUC are high and remain stable under several perturbations, but degrade noticeably under label noise and strong outlier injection. For regression, baseline mean squared error and R² show moderate fit, with small changes under mild perturbations but larger error and R² degradation under stronger distributional shifts, especially outliers. The primary limitation is the low identity confidence for the underlying dataset and the absence of verified model-run artifacts, which restricts how strongly these robustness patterns can be generalized beyond this specific, partially inferred experimental setup.

1. Environment and Reproducibility Setup

The evaluation IR was constructed for the TabPFN repository using schema version ar2.ir.v0.1. Artifacts were ingested via two adapters: one for standard model-run outputs and one for robustness evaluations. In total, nine files were detected across these adapters, spanning model-run reports and robustness summaries.

Model-run artifacts are recorded under a dedicated results directory, and robustness artifacts are stored under a separate robustness results directory. Together, these directories provide the inputs for the two robustness evaluations used in this report (one binary classification, one regression), though several model-run files could not be integrated into the IR due to adapter errors, limiting direct linkage between training/evaluation runs and robustness tests.

2. Model Run Results

The IR contains references to multiple model-run report files associated with TabPFN and related classification tasks, but all such entries report an error when the modelrun adapter attempted to populate structured model_runs. As a result, no usable model-run metrics (such as held-out accuracy, calibration, or confusion matrices) are available in the current IR.

This absence of structured model-run artifacts means that robustness analyses cannot be cross-checked against independently logged baseline performance for the same datasets and configurations. Consequently, all conclusions in this report rely solely on the robustness files themselves, without an external verification of the baseline metrics.

3. Robustness Evaluation


Binary Classification
For the binary classification evaluation (robustness:TabPFN:dataset:classification), TabPFN is tested on a tabular dataset with baseline performance of accuracy 0.9734 and AUC 0.9954. This baseline indicates very few misclassifications and high separability between classes under the nominal setting defined in the robustness artifact.

Under several perturbation scenarios with unspecified names but parameterized variations, performance remains close to or better than baseline in many cases. For example, two scenarios with an added ratio parameter of 0.2 yield accuracies of 0.9840 and 0.9800 and AUCs of 0.9978 and 0.9959, corresponding to positive accuracy deltas (up to 0.0106) and small positive AUC deltas (up to 0.0023). A scenario with an epsilon_scale of 0.05 similarly yields accuracy 0.9800 and AUC 0.9957, again slightly improving upon baseline. Another scenario without explicit parameters yields accuracy 0.9800 and AUC 0.9965, with small positive deltas as well. These results show that for moderate perturbations of the type encoded by ratio and epsilon_scale, TabPFN’s binary classification accuracy and AUC remain stable or slightly improved relative to the nominal condition.

In contrast, more severe or qualitatively different perturbations produce noticeable degradation. When a parameter p=0.1 is applied, accuracy declines to 0.9600 and AUC to 0.9948, with negative accuracy and AUC deltas (−0.0134 and −0.0006, respectively). Under an outlier_scale of 3, accuracy decreases substantially to 0.8000, and AUC falls to 0.9905, representing large negative deltas (−0.1734 for accuracy and −0.0049 for AUC) and a reported accuracy percent change of about −17.8%. Introducing a noise_rate of 0.1 similarly reduces accuracy to 0.9200 and AUC to 0.9506, with accuracy delta −0.0534 and the largest reported AUC percent decline (about −4.51%). Taken together, these results show that TabPFN’s binary classification performance is relatively robust to moderate perturbations parameterized by ratio and epsilon_scale, but accuracy and AUC are sensitive to stronger distributional shifts such as heavy outliers and label or feature noise. The evidence therefore supports the conclusion that binary classification robustness is high under mild shifts but degrades under more aggressive noise and outlier conditions.

Multiclass Classification
No multiclass classification robustness evaluations are present in the IR. Although a multiclass robustness file is listed in the provenance metadata, there is no corresponding parsed evaluation entry, so no multiclass baseline metrics or perturbation results can be analyzed. As a result, no conclusions can be drawn about TabPFN’s multiclass robustness from the available artifacts.

Regression
For the regression evaluation (robustness:TabPFN:dataset:regression), TabPFN is assessed on a regression task over a tabular dataset. The baseline performance is an MSE of 2616.64 and an R² of 0.5453, indicating a moderate amount of unexplained variance relative to the variance in the target variable.

Under several perturbations, regression performance changes modestly in some scenarios and more dramatically in others. A scenario with ratio=0.2 achieves MSE 2585.47 and R² 0.5508, with a small MSE decrease (−31.17) and R² increase (+0.0054), and a reported MSE percent change around −1.19%. Another ratio=0.2 scenario, however, yields MSE 2661.98 and R² 0.5375, with slightly worse metrics (MSE delta +45.34, R² delta −0.0079). An epsilon_scale of 0.05 produces MSE 2599.50 and R² 0.5483, again only modestly improved over baseline (MSE delta −17.14, R² delta +0.0030). These results suggest that for moderate perturbations characterized by ratio and epsilon_scale, TabPFN’s regression error and explained variance fluctuate only slightly around baseline.

In contrast, larger distributional changes lead to more pronounced degradation. When a parameter p=0.1 is applied, MSE increases to 2877.21 and R² falls to 0.5001, corresponding to an MSE delta of +260.57 and R² delta of −0.0453, with a reported MSE percent increase of about 9.96% and R² percent decrease around −8.30%. Under an outlier_scale of 3, the impact is stronger: MSE rises to 3265.01 and R² drops to 0.4327, for an MSE delta of +648.37 and R² delta of −0.1127, with an MSE percent increase of about 24.78% and the worst-case reported R² percent change (−20.66%). A further scenario without explicit parameters yields MSE 2810.21 and R² 0.5117, also worse than baseline by 193.57 in MSE and −0.0336 in R². These results indicate that TabPFN’s regression performance is relatively stable under small perturbations but shows substantial sensitivity in both error magnitude and explained variance when exposed to more extreme shifts such as strong outliers or higher p perturbation levels. The evidence thus supports the conclusion that regression robustness is moderate for mild changes but limited under heavier distribution shifts.

4. Limitations

The most consequential limitation is that both robustness evaluations have low identity confidence, with the dataset metadata inferred or missing, which restricts our ability to contextualize results by domain, scale, or data composition. Additionally, model-run artifacts referenced in the provenance could not be converted into structured model_runs, so no independent baseline runs or alternative metrics are available to validate or complement the robustness baselines.

These issues collectively reduce confidence in the generalizability of the robustness findings and constrain this report to describing relative behavior within the provided robustness scenarios only.

5. Conclusion and Recommendations


Across tasks, the available robustness artifacts suggest that TabPFN maintains high binary classification performance and moderate regression performance under several mild perturbations, while both tasks exhibit noticeable degradation under stronger disturbances such as label or feature noise, higher perturbation probabilities, and heavy outlier scales. Because the dataset identity is uncertain and model-run baselines are missing, these findings should be interpreted as indicative patterns for this particular experimental setup rather than definitive characterizations of TabPFN’s robustness in general.

Recommendations

Prioritize regenerating and integrating structured model-run artifacts for the same datasets to validate robustness baselines and provide additional metrics (e.g., calibration for classification, residual analysis for regression).
Repeat robustness evaluations with fully specified and documented datasets to improve identity confidence and enable domain-specific interpretation of robustness.
Extend binary classification robustness tests to explicitly labeled perturbation types (e.g., distinct label noise vs. covariate shift) to clarify which changes drive the observed accuracy and AUC declines.
For regression, explore mitigation strategies specifically targeting sensitivity to outliers (e.g., robust loss functions) and re-evaluate under the same outlier_scale scenarios to quantify improvements.
Appendix (Artifact Summary)
Adapters: 2 (modelrun, robustness).
Files detected: 9 total, with robustness artifacts covering one binary classification evaluation and one regression evaluation; additional robustness and model-run files are referenced but not fully integrated into the IR.