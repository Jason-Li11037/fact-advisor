export const TABPFN_REPORT = `
# Model Evaluation and Robustness Report: TabPFN

## Executive Summary
This report evaluates the TabPFN model using robustness artifacts for one binary classification setting and one regression setting on an unnamed tabular dataset. For binary classification, baseline accuracy and AUC are high and remain stable under several perturbations, but degrade noticeably under label noise and strong outlier injection.

## 1. Environment and Reproducibility Setup
The evaluation IR was constructed for the TabPFN repository using schema version ar2.ir.v0.1. Artifacts were ingested via two adapters: one for standard model-run outputs and one for robustness evaluations. In total, nine files were detected across these adapters.

## 2. Model Run Results
The IR contains references to multiple model-run report files associated with TabPFN and related classification tasks.

## 3. Robustness Evaluation

### Binary Classification
For the binary classification evaluation (robustness:TabPFN:dataset:classification), TabPFN is tested on a tabular dataset with baseline performance of **accuracy 0.9734 and AUC 0.9954**. This baseline indicates very few misclassifications and high separability between classes.

Under several perturbation scenarios:
- **Minor Perturbations (ratio=0.2):** Accuracy 0.9840 (+0.0106), AUC 0.9978. Performance improves or remains stable.
- **Moderate Perturbations (p=0.1):** Accuracy drops to 0.9600, AUC to 0.9948.
- **Strong Outliers (outlier_scale=3):** Accuracy decreases substantially to 0.8000 (-17.8%), AUC 0.9905.
- **Label Noise (noise_rate=0.1):** Accuracy 0.9200, AUC 0.9506 (-4.51%).

Result: TabPFN is robust to moderate perturbations but sensitive to strong distributional shifts (heavy outliers, label noise).

### Regression
Baseline performance is MSE 2616.64 and R² 0.5453.
- **Minor Perturbations:** Small fluctuations in error.
- **Strong Outliers:** MSE increases by ~24.78%, R² drops by ~20.66%.

## 4. Conclusion
Across tasks, the available robustness artifacts suggest that **TabPFN maintains high binary classification performance** and moderate regression performance under several mild perturbations. It is a credible algorithm for classification tasks, though care must be taken regarding input data quality (outliers/noise).
`;