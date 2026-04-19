import { VALIDATION_MESSAGES } from './Messages';

export const validateField = (name: string, value: string): string => {
  if (!value && name !== 'addressLine2' && name !== 'area' && name !== 'confirmPassword') {
     if (name === 'name') return VALIDATION_MESSAGES.USER_NAME_REQUIRED;
     if (name === 'email') return VALIDATION_MESSAGES.USER_EMAIL_REQUIRED;
     if (name === 'password') return VALIDATION_MESSAGES.USER_PASSWORD_REQUIRED;
     if (name === 'phoneNumber') return VALIDATION_MESSAGES.USER_PHONE_REQUIRED;
     if (name === 'gender') return VALIDATION_MESSAGES.USER_GENDER_REQUIRED;
     
     if (name === 'addressLine1') return VALIDATION_MESSAGES.ADDRESS_LINE1_REQUIRED;
     if (name === 'city') return VALIDATION_MESSAGES.ADDRESS_CITY_REQUIRED;
     if (name === 'state') return VALIDATION_MESSAGES.ADDRESS_STATE_REQUIRED;
     if (name === 'country') return VALIDATION_MESSAGES.ADDRESS_COUNTRY_REQUIRED;
     if (name === 'pincode') return VALIDATION_MESSAGES.ADDRESS_PINCODE_REQUIRED;

     if (name === 'organizationName') return VALIDATION_MESSAGES.FORM_ORG_REQUIRED;
     if (name === 'financialYear') return VALIDATION_MESSAGES.FORM_FY_REQUIRED;
     
     return VALIDATION_MESSAGES.REQUIRED;
  }

  switch (name) {
    case 'name':
      if (!/^[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\s[A-Z][a-z]+$/.test(value)) {
        return VALIDATION_MESSAGES.USER_NAME_INVALID;
      }
      break;

    case 'email':
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return VALIDATION_MESSAGES.USER_EMAIL_INVALID;
      }
      break;

    case 'password':
      if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@#$%^&+=!*)(]).{7,20}$/.test(value)) {
        return VALIDATION_MESSAGES.USER_PASSWORD_INVALID;
      }
      break;

    case 'phoneNumber':
      if (!/^[6-9]\d{9}$/.test(value)) {
        return VALIDATION_MESSAGES.USER_PHONE_INVALID;
      }
      break;

    case 'pincode':
      if (!/^\d{6}$/.test(value)) {
        return VALIDATION_MESSAGES.ADDRESS_PINCODE_INVALID;
      }
      break;
      
    case 'financialYear':
      if (!/^\d{4}-\d{4}$/.test(value)) {
          return VALIDATION_MESSAGES.FORM_FY_INVALID;
      }
      break;
    
    case 'amount':
        if(Number(value) <= 0) return VALIDATION_MESSAGES.TX_AMOUNT_INVALID;
        break;
        
    case 'taxAmount':
        if(Number(value) < 0) return VALIDATION_MESSAGES.TX_TAX_INVALID;
        break;

    default:
      break;
  }
  return '';
};