export interface AddressDTO {
  addressLine1: string;
  addressLine2?: string;
  area?: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export interface UserDTO {
  userId?: number;
  name: string;
  email: string;
  password?: string;
  gender: 'MALE' | 'FEMALE' | 'OTHERS';
  phoneNumber: string;
  address: AddressDTO;
}

export interface LoginResponse {
  message?: string;
}