// Organic compounds with PubChem structure images
// Images fetched from PubChem REST API (free, no key needed)
const organicGallery = [
  // 烷烃
  { formula: "CH4",       name: "Methane",           nameZH: "甲烷" },
  { formula: "C2H6",      name: "Ethane",            nameZH: "乙烷" },
  { formula: "C3H8",      name: "Propane",           nameZH: "丙烷" },
  { formula: "C4H10",     name: "Butane",            nameZH: "丁烷" },
  { formula: "C5H12",     name: "Pentane",           nameZH: "戊烷" },
  { formula: "C6H14",     name: "Hexane",            nameZH: "己烷" },
  // 烯烃炔烃
  { formula: "C2H4",      name: "Ethylene",          nameZH: "乙烯" },
  { formula: "C3H6",      name: "Propylene",         nameZH: "丙烯" },
  { formula: "C2H2",      name: "Acetylene",         nameZH: "乙炔" },
  // 环烃
  { formula: "C3H6",      name: "Cyclopropane",      nameZH: "环丙烷" },
  { formula: "C5H10",     name: "Cyclopentane",      nameZH: "环戊烷" },
  { formula: "C6H12",     name: "Cyclohexane",       nameZH: "环己烷" },
  // 芳香烃
  { formula: "C6H6",      name: "Benzene",           nameZH: "苯" },
  { formula: "C7H8",      name: "Toluene",           nameZH: "甲苯" },
  { formula: "C8H10",     name: "Xylene",            nameZH: "二甲苯" },
  { formula: "C10H8",     name: "Naphthalene",       nameZH: "萘" },
  { formula: "C14H10",    name: "Anthracene",        nameZH: "蒽" },
  // 醇
  { formula: "CH3OH",     name: "Methanol",          nameZH: "甲醇" },
  { formula: "C2H5OH",    name: "Ethanol",           nameZH: "乙醇" },
  { formula: "C3H7OH",    name: "Propanol",          nameZH: "丙醇" },
  { formula: "C3H8O3",    name: "Glycerol",          nameZH: "甘油" },
  // 酚
  { formula: "C6H5OH",    name: "Phenol",            nameZH: "苯酚" },
  // 醚
  { formula: "C2H5OC2H5", name: "Diethyl Ether",     nameZH: "乙醚" },
  // 醛
  { formula: "HCHO",      name: "Formaldehyde",      nameZH: "甲醛" },
  { formula: "CH3CHO",    name: "Acetaldehyde",      nameZH: "乙醛" },
  { formula: "C6H5CHO",   name: "Benzaldehyde",      nameZH: "苯甲醛" },
  // 酮
  { formula: "CH3COCH3",  name: "Acetone",           nameZH: "丙酮" },
  // 羧酸
  { formula: "HCOOH",     name: "Formic Acid",       nameZH: "甲酸" },
  { formula: "CH3COOH",   name: "Acetic Acid",       nameZH: "乙酸" },
  { formula: "C6H5COOH",  name: "Benzoic Acid",      nameZH: "苯甲酸" },
  { formula: "H2C2O4",    name: "Oxalic Acid",       nameZH: "草酸" },
  { formula: "C6H8O7",    name: "Citric Acid",       nameZH: "柠檬酸" },
  { formula: "C7H6O3",    name: "Salicylic Acid",    nameZH: "水杨酸" },
  // 酯
  { formula: "CH3COOC2H5",name: "Ethyl Acetate",     nameZH: "乙酸乙酯" },
  // 胺
  { formula: "C6H5NH2",   name: "Aniline",           nameZH: "苯胺" },
  // 硝基化合物
  { formula: "C6H5NO2",   name: "Nitrobenzene",      nameZH: "硝基苯" },
  { formula: "C7H5N3O6",  name: "TNT",               nameZH: "TNT炸药" },
  // 糖
  { formula: "C6H12O6",   name: "Glucose",           nameZH: "葡萄糖" },
  { formula: "C6H12O6",   name: "Fructose",          nameZH: "果糖" },
  { formula: "C12H22O11", name: "Sucrose",           nameZH: "蔗糖" },
  // 生物分子
  { formula: "C2H5NO2",   name: "Glycine",           nameZH: "甘氨酸" },
  { formula: "C3H7NO2",   name: "Alanine",           nameZH: "丙氨酸" },
  { formula: "C8H10N4O2", name: "Caffeine",          nameZH: "咖啡因" },
  { formula: "C9H8O4",    name: "Aspirin",           nameZH: "阿司匹林" },
  { formula: "C8H9NO2",   name: "Paracetamol",       nameZH: "扑热息痛" },
  { formula: "C10H14N2",  name: "Nicotine",          nameZH: "尼古丁" },
  { formula: "C6H8O6",    name: "Ascorbic Acid",     nameZH: "维生素C" },
  { formula: "C7H5NO3S",  name: "Saccharin",         nameZH: "糖精" },
  { formula: "C13H18O2",  name: "Ibuprofen",         nameZH: "布洛芬" },
  { formula: "C20H14O4",  name: "Phenolphthalein",   nameZH: "酚酞" },
];

// Generate PubChem image URL
function getStructureImage(name) {
  return `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(name)}/PNG?image_size=120`;
}

export { organicGallery, getStructureImage };
