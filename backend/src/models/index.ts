import { Firm } from './Firm'
import { User } from './User'
import { StaffPermission } from './StaffPermission'
import { Customer } from './Customer'
import { CustomerType } from './CustomerType'
import { CustomerWorkBasis } from './CustomerWorkBasis'
import { CustomerAgreementItem } from './CustomerAgreementItem'
import { CustomerDocument } from './Document'
import { Payment } from './Payment'
import { Expense } from './Expense'
import { Visit } from './Visit'
import { Lead } from './Lead'
import { GalleryItem } from './GalleryItem'
import { SavedPrompt } from './SavedPrompt'
import { WebsiteContent } from './WebsiteContent'

Firm.hasMany(User, { foreignKey: 'firmId' })
User.belongsTo(Firm, { foreignKey: 'firmId' })

User.hasOne(StaffPermission, { foreignKey: 'userId' })
StaffPermission.belongsTo(User, { foreignKey: 'userId' })

Firm.hasMany(Customer, { foreignKey: 'firmId' })
Customer.belongsTo(Firm, { foreignKey: 'firmId' })
Customer.belongsTo(User, { foreignKey: 'assignedStaffId', as: 'assignedStaff' })

Customer.hasMany(CustomerType, { foreignKey: 'customerId', as: 'typeRows', onDelete: 'CASCADE' })
CustomerType.belongsTo(Customer, { foreignKey: 'customerId' })

Customer.hasMany(CustomerWorkBasis, { foreignKey: 'customerId', as: 'workBasisRows', onDelete: 'CASCADE' })
CustomerWorkBasis.belongsTo(Customer, { foreignKey: 'customerId' })

Customer.hasMany(CustomerAgreementItem, { foreignKey: 'customerId', as: 'agreementItemRows', onDelete: 'CASCADE' })
CustomerAgreementItem.belongsTo(Customer, { foreignKey: 'customerId' })

Firm.hasMany(CustomerDocument, { foreignKey: 'firmId' })
Customer.hasMany(CustomerDocument, { foreignKey: 'customerId', onDelete: 'CASCADE' })
CustomerDocument.belongsTo(Customer, { foreignKey: 'customerId' })

Firm.hasMany(Payment, { foreignKey: 'firmId' })
Customer.hasMany(Payment, { foreignKey: 'customerId', onDelete: 'CASCADE' })
Payment.belongsTo(Customer, { foreignKey: 'customerId' })

Firm.hasMany(Expense, { foreignKey: 'firmId' })
Customer.hasMany(Expense, { foreignKey: 'customerId', onDelete: 'CASCADE' })
Expense.belongsTo(Customer, { foreignKey: 'customerId' })

Firm.hasMany(Visit, { foreignKey: 'firmId' })
Customer.hasMany(Visit, { foreignKey: 'customerId', onDelete: 'CASCADE' })
Visit.belongsTo(Customer, { foreignKey: 'customerId' })
Visit.belongsTo(User, { foreignKey: 'assignedToUserId', as: 'assignedTo' })

Firm.hasMany(Lead, { foreignKey: 'firmId' })
Lead.belongsTo(Firm, { foreignKey: 'firmId' })

Firm.hasMany(GalleryItem, { foreignKey: 'firmId' })
GalleryItem.belongsTo(Firm, { foreignKey: 'firmId' })
GalleryItem.belongsTo(Customer, { foreignKey: 'customerId' })

Firm.hasMany(SavedPrompt, { foreignKey: 'firmId' })

Firm.hasOne(WebsiteContent, { foreignKey: 'firmId' })
WebsiteContent.belongsTo(Firm, { foreignKey: 'firmId' })

export {
  Firm,
  User,
  StaffPermission,
  Customer,
  CustomerType,
  CustomerWorkBasis,
  CustomerAgreementItem,
  CustomerDocument,
  Payment,
  Expense,
  Visit,
  Lead,
  GalleryItem,
  SavedPrompt,
  WebsiteContent,
}
