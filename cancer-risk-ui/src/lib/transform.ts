
export function mapToBackendKeys(p: Record<string, unknown>) {
  return {
    // front     : backend
    age           : p.age,
    gender        : p.gender,
    bilirubin     : p.bilirubin,
    alk_phosphate : p.alk_phosphate, 
    sgpt          : p.sgpt,
    sgot          : p.sgot,
    total_proteins: p.total_proteins,
    albumin       : p.albumin,
    hist_cancer   : p.hist_cancer
  };
}
