import { Currency } from './currency';
import { User } from "./user";

export interface Source {
    id: number,
    secondId: string,
    creditCardId?: string,
    pluggyAccountId?: string,
    name: string,
    type: string,
    imageUrl: string,
    Currency: Currency,
    active: boolean,
    isInvestingSource: boolean,
    alreadyPaidTithingValue: number,
    User: User,
    createdAt?: string,
    updatedAt?: string,
}
