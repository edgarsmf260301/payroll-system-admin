import { ObjectId } from "mongodb";

export interface EmployeeValidationData {
  fullName: string;
  employeeId: string;
  hireDate: string;
  position: string;
  salary?: number;
  bonuses?: number;
  baseSalary?: string;
  foodBonus?: string;
  nightBonus?: string;
  weekendWork: boolean;
  companyId: string;
  registeredInSocialSecurity?: boolean;
}

export interface CompanyValidationData {
  name: string;
  rif: string;
  baseSalary: string;
  foodBonus: string;
  nightBonus: string;
  weekendWork: boolean;
  saturday: boolean;
  sunday: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateEmployeeData = (data: Partial<EmployeeValidationData>): ValidationResult => {
  const errors: string[] = [];

  // Validar nombre completo
  if (!data.fullName || typeof data.fullName !== 'string') {
    errors.push("El nombre completo es obligatorio");
  } else if (data.fullName.trim().length < 2) {
    errors.push("El nombre completo debe tener al menos 2 caracteres");
  } else if (data.fullName.trim().length > 100) {
    errors.push("El nombre completo no puede exceder 100 caracteres");
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(data.fullName.trim())) {
    errors.push("El nombre completo solo puede contener letras y espacios");
  }

  // Validar identificación
  if (!data.employeeId || typeof data.employeeId !== 'string') {
    errors.push("La identificación es obligatoria");
  } else if (!/^[VE]-\d{7,9}$/.test(data.employeeId.trim())) {
    errors.push("La identificación debe tener el formato V-12345678 o E-12345678");
  }

  // Validar fecha de contratación
  if (!data.hireDate || typeof data.hireDate !== 'string') {
    errors.push("La fecha de contratación es obligatoria");
  } else {
    const hireDate = new Date(data.hireDate);
    const today = new Date();
    const minDate = new Date('1900-01-01');
    
    if (isNaN(hireDate.getTime())) {
      errors.push("La fecha de contratación no es válida");
    } else if (hireDate > today) {
      errors.push("La fecha de contratación no puede ser futura");
    } else if (hireDate < minDate) {
      errors.push("La fecha de contratación no puede ser anterior a 1900");
    }
  }

  // Validar cargo
  if (!data.position || typeof data.position !== 'string') {
    errors.push("El cargo es obligatorio");
  } else if (data.position.trim().length < 2) {
    errors.push("El cargo debe tener al menos 2 caracteres");
  } else if (data.position.trim().length > 50) {
    errors.push("El cargo no puede exceder 50 caracteres");
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(data.position.trim())) {
    errors.push("El cargo solo puede contener letras y espacios");
  }
  // Validar campo de seguro social (opcional, solo tipo booleano)
  if (data.registeredInSocialSecurity !== undefined && typeof data.registeredInSocialSecurity !== 'boolean') {
    errors.push("El campo de seguro social debe ser verdadero o falso");
  }

  // Validar salario y bonos (configuración de empresa)
  if (data.salary !== undefined) {
    if (typeof data.salary !== 'number' || isNaN(data.salary)) {
      errors.push("El salario debe ser un número válido");
    } else if (data.salary < 0) {
      errors.push("El salario no puede ser negativo");
    } else if (data.salary > 1000000) {
      errors.push("El salario no puede exceder $1,000,000");
    }
  }

  if (data.bonuses !== undefined) {
    if (typeof data.bonuses !== 'number' || isNaN(data.bonuses)) {
      errors.push("Los bonos deben ser un número válido");
    } else if (data.bonuses < 0) {
      errors.push("Los bonos no pueden ser negativos");
    } else if (data.bonuses > 500000) {
      errors.push("Los bonos no pueden exceder $500,000");
    }
  }

  // Validar salario base, bono alimenticio y bono nocturno (configuración personalizada)
  if (data.baseSalary !== undefined) {
    if (!data.baseSalary || typeof data.baseSalary !== 'string') {
      errors.push("El salario base es obligatorio");
    } else {
      const salaryValue = parseFloat(data.baseSalary.replace(/[^\d.-]/g, ''));
      if (isNaN(salaryValue) || salaryValue < 0) {
        errors.push("El salario base debe ser un número válido mayor a 0");
      } else if (salaryValue > 1000000) {
        errors.push("El salario base no puede exceder $1,000,000");
      }
    }
  }

  if (data.foodBonus !== undefined) {
    if (!data.foodBonus || typeof data.foodBonus !== 'string') {
      errors.push("El bono alimenticio es obligatorio");
    } else {
      const bonusValue = parseFloat(data.foodBonus.replace(/[^\d.-]/g, ''));
      if (isNaN(bonusValue) || bonusValue < 0) {
        errors.push("El bono alimenticio debe ser un número válido mayor o igual a 0");
      } else if (bonusValue > 500000) {
        errors.push("El bono alimenticio no puede exceder $500,000");
      }
    }
  }

  if (data.nightBonus !== undefined) {
    if (!data.nightBonus || typeof data.nightBonus !== 'string') {
      errors.push("El bono nocturno es obligatorio");
    } else {
      const bonusValue = parseFloat(data.nightBonus.replace(/[^\d.-]/g, ''));
      if (isNaN(bonusValue) || bonusValue < 0) {
        errors.push("El bono nocturno debe ser un número válido mayor o igual a 0");
      } else if (bonusValue > 500000) {
        errors.push("El bono nocturno no puede exceder $500,000");
      }
    }
  }

  // Validar trabajo en fines de semana
  if (typeof data.weekendWork !== 'boolean') {
    errors.push("El campo de trabajo en fines de semana debe ser verdadero o falso");
  }

  // Validar ID de empresa
  if (!data.companyId || typeof data.companyId !== 'string') {
    errors.push("El ID de la empresa es obligatorio");
  } else if (!ObjectId.isValid(data.companyId)) {
    errors.push("El ID de la empresa no es válido");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateCompanyData = (data: Partial<CompanyValidationData>): ValidationResult => {
  const errors: string[] = [];

  // Validar nombre de empresa
  if (!data.name || typeof data.name !== 'string') {
    errors.push("El nombre de la empresa es obligatorio");
  } else if (data.name.trim().length < 2) {
    errors.push("El nombre de la empresa debe tener al menos 2 caracteres");
  } else if (data.name.trim().length > 100) {
    errors.push("El nombre de la empresa no puede exceder 100 caracteres");
  } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-\.]+$/.test(data.name.trim())) {
    errors.push("El nombre de la empresa contiene caracteres no permitidos");
  }

  // Validar RIF
  if (!data.rif || typeof data.rif !== 'string') {
    errors.push("El RIF es obligatorio");
  } else {
    const cleanRif = data.rif.replace(/[^A-Za-z0-9-]/g, "");
    if (cleanRif.length < 8 || cleanRif.length > 12) {
      errors.push("El RIF debe tener entre 8 y 12 caracteres");
    } else if (!/^[A-Za-z]-[0-9-]+$/.test(data.rif.trim())) {
      errors.push("El RIF debe tener el formato correcto (ej: J-12345678-9)");
    }
  }

  // Validar salario base
  if (!data.baseSalary || typeof data.baseSalary !== 'string') {
    errors.push("El salario base es obligatorio");
  } else {
    const salaryValue = parseFloat(data.baseSalary.replace(/[^\d.-]/g, ''));
    if (isNaN(salaryValue) || salaryValue < 0) {
      errors.push("El salario base debe ser un número válido mayor a 0");
    } else if (salaryValue > 1000000) {
      errors.push("El salario base no puede exceder $1,000,000");
    }
  }

  // Validar bono alimenticio
  if (!data.foodBonus || typeof data.foodBonus !== 'string') {
    errors.push("El bono alimenticio es obligatorio");
  } else {
    const bonusValue = parseFloat(data.foodBonus.replace(/[^\d.-]/g, ''));
    if (isNaN(bonusValue) || bonusValue < 0) {
      errors.push("El bono alimenticio debe ser un número válido mayor o igual a 0");
    } else if (bonusValue > 500000) {
      errors.push("El bono alimenticio no puede exceder $500,000");
    }
  }

  // Validar bono nocturno
  if (!data.nightBonus || typeof data.nightBonus !== 'string') {
    errors.push("El bono nocturno es obligatorio");
  } else {
    const bonusValue = parseFloat(data.nightBonus.replace(/[^\d.-]/g, ''));
    if (isNaN(bonusValue) || bonusValue < 0) {
      errors.push("El bono nocturno debe ser un número válido mayor o igual a 0");
    } else if (bonusValue > 500000) {
      errors.push("El bono nocturno no puede exceder $500,000");
    }
  }

  // Validar trabajo en fines de semana
  if (typeof data.weekendWork !== 'boolean') {
    errors.push("El campo de trabajo en fines de semana debe ser verdadero o falso");
  }

  // Validar sábado
  if (typeof data.saturday !== 'boolean') {
    errors.push("El campo de sábado debe ser verdadero o falso");
  }

  // Validar domingo
  if (typeof data.sunday !== 'boolean') {
    errors.push("El campo de domingo debe ser verdadero o falso");
  }

  // Validar lógica de fines de semana
  if (data.weekendWork && !data.saturday && !data.sunday) {
    errors.push("Si trabaja fines de semana, debe seleccionar al menos un día");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const sanitizeEmployeeData = (data: any): Partial<EmployeeValidationData> => {
  return {
    fullName: typeof data.fullName === 'string' ? data.fullName.trim() : '',
    employeeId: typeof data.employeeId === 'string' ? data.employeeId.trim() : '',
    hireDate: typeof data.hireDate === 'string' ? data.hireDate : '',
    position: typeof data.position === 'string' ? data.position.trim() : '',
    salary: typeof data.salary === 'number' ? data.salary : 
           typeof data.salary === 'string' ? parseFloat(data.salary.replace(/[^\d.-]/g, '')) : undefined,
    bonuses: typeof data.bonuses === 'number' ? data.bonuses : 
            typeof data.bonuses === 'string' ? parseFloat(data.bonuses.replace(/[^\d.-]/g, '')) : undefined,
    baseSalary: typeof data.baseSalary === 'string' ? data.baseSalary : undefined,
    foodBonus: typeof data.foodBonus === 'string' ? data.foodBonus : undefined,
    nightBonus: typeof data.nightBonus === 'string' ? data.nightBonus : undefined,
    weekendWork: typeof data.weekendWork === 'boolean' ? data.weekendWork : false,
    companyId: typeof data.companyId === 'string' ? data.companyId : ''
  };
};

export const sanitizeCompanyData = (data: any): Partial<CompanyValidationData> => {
  return {
    name: typeof data.name === 'string' ? data.name.trim() : '',
    rif: typeof data.rif === 'string' ? data.rif.trim() : '',
    baseSalary: typeof data.baseSalary === 'string' ? data.baseSalary : '',
    foodBonus: typeof data.foodBonus === 'string' ? data.foodBonus : '',
    nightBonus: typeof data.nightBonus === 'string' ? data.nightBonus : '',
    weekendWork: typeof data.weekendWork === 'boolean' ? data.weekendWork : false,
    saturday: typeof data.saturday === 'boolean' ? data.saturday : false,
    sunday: typeof data.sunday === 'boolean' ? data.sunday : false
  };
}; 