import { Firm } from './Firm'
import { Package } from './Package'
import { User } from './User'
import { StaffPermission } from './StaffPermission'
import { Customer } from './Customer'
import { CustomerType } from './CustomerType'
import { CustomerWorkBasis } from './CustomerWorkBasis'
import { CustomerAgreementItem } from './CustomerAgreementItem'
import { CustomerDocument } from './Document'
import { Payment } from './Payment'
import { Expense } from './Expense'
import { OfficeExpense } from './OfficeExpense'
import { Visit } from './Visit'
import { VisitPhoto } from './VisitPhoto'
import { Lead } from './Lead'
import { GalleryItem } from './GalleryItem'
import { SavedPrompt } from './SavedPrompt'
import { WebsiteContent } from './WebsiteContent'
import { Artist } from './Artist'
import { ArtistRating } from './ArtistRating'
import { ArtistArea } from './ArtistArea'
import { MaterialVendor } from './MaterialVendor'
import { VendorMaterial } from './VendorMaterial'
import { VendorRating } from './VendorRating'
import { VendorCategory } from './VendorCategory'
import { MaterialCatalogItem } from './MaterialCatalogItem'
import { StaffProfile } from './StaffProfile'
import { SalaryStructure } from './SalaryStructure'
import { SalarySlip } from './SalarySlip'
import { StaffNote } from './StaffNote'
import { DropdownOption } from './DropdownOption'
import { Reimbursement, ReimbursementEvent } from './Reimbursement'

Firm.hasMany(User, { foreignKey: 'firmId' })
User.belongsTo(Firm, { foreignKey: 'firmId' })

Firm.belongsTo(Package, { foreignKey: 'packageId', as: 'package' })
Package.hasMany(Firm, { foreignKey: 'packageId' })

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

Firm.hasMany(OfficeExpense, { foreignKey: 'firmId' })
OfficeExpense.belongsTo(Firm, { foreignKey: 'firmId' })
OfficeExpense.belongsTo(User, { foreignKey: 'recordedBy', as: 'recordedByUser' })

Firm.hasMany(Visit, { foreignKey: 'firmId' })
Customer.hasMany(Visit, { foreignKey: 'customerId', onDelete: 'CASCADE' })
Visit.belongsTo(Customer, { foreignKey: 'customerId' })
Visit.belongsTo(User, { foreignKey: 'assignedToUserId', as: 'assignedTo' })

Firm.hasMany(VisitPhoto, { foreignKey: 'firmId' })
Visit.hasMany(VisitPhoto, { foreignKey: 'visitId', as: 'photos', onDelete: 'CASCADE' })
VisitPhoto.belongsTo(Visit, { foreignKey: 'visitId' })

Firm.hasMany(Lead, { foreignKey: 'firmId' })
Lead.belongsTo(Firm, { foreignKey: 'firmId' })

Firm.hasMany(GalleryItem, { foreignKey: 'firmId' })
GalleryItem.belongsTo(Firm, { foreignKey: 'firmId' })
GalleryItem.belongsTo(Customer, { foreignKey: 'customerId' })

Firm.hasMany(SavedPrompt, { foreignKey: 'firmId' })

Firm.hasOne(WebsiteContent, { foreignKey: 'firmId' })
WebsiteContent.belongsTo(Firm, { foreignKey: 'firmId' })

Firm.hasMany(Artist, { foreignKey: 'firmId' })
Artist.belongsTo(Firm, { foreignKey: 'firmId' })

Artist.hasMany(ArtistRating, { foreignKey: 'artistId', as: 'ratingRows', onDelete: 'CASCADE' })
ArtistRating.belongsTo(Artist, { foreignKey: 'artistId' })
ArtistRating.belongsTo(Customer, { foreignKey: 'customerId' })

Artist.hasMany(ArtistArea, { foreignKey: 'artistId', as: 'areaRows', onDelete: 'CASCADE' })
ArtistArea.belongsTo(Artist, { foreignKey: 'artistId' })

Firm.hasMany(MaterialVendor, { foreignKey: 'firmId' })
MaterialVendor.belongsTo(Firm, { foreignKey: 'firmId' })

MaterialVendor.hasMany(VendorMaterial, { foreignKey: 'vendorId', as: 'materialRows', onDelete: 'CASCADE' })
VendorMaterial.belongsTo(MaterialVendor, { foreignKey: 'vendorId' })

MaterialVendor.hasMany(VendorRating, { foreignKey: 'vendorId', as: 'ratingRows', onDelete: 'CASCADE' })
VendorRating.belongsTo(MaterialVendor, { foreignKey: 'vendorId' })
VendorRating.belongsTo(Customer, { foreignKey: 'customerId' })

MaterialVendor.hasMany(VendorCategory, { foreignKey: 'vendorId', as: 'categoryRows', onDelete: 'CASCADE' })
VendorCategory.belongsTo(MaterialVendor, { foreignKey: 'vendorId' })

// Staff details & salary module (additive — nothing above changes).
User.hasOne(StaffProfile, { foreignKey: 'userId', as: 'profile', onDelete: 'CASCADE' })
StaffProfile.belongsTo(User, { foreignKey: 'userId' })
User.hasOne(SalaryStructure, { foreignKey: 'userId', as: 'salaryStructure', onDelete: 'CASCADE' })
SalaryStructure.belongsTo(User, { foreignKey: 'userId' })
User.hasMany(SalarySlip, { foreignKey: 'userId', as: 'salarySlips', onDelete: 'CASCADE' })
SalarySlip.belongsTo(User, { foreignKey: 'userId' })
StaffNote.belongsTo(User, { foreignKey: 'senderId', as: 'sender' })
StaffNote.belongsTo(User, { foreignKey: 'recipientId', as: 'recipient' })
Reimbursement.belongsTo(User, { foreignKey: 'userId', as: 'staff' })
Reimbursement.belongsTo(User, { foreignKey: 'submittedBy', as: 'submitter' })
Reimbursement.hasMany(ReimbursementEvent, { foreignKey: 'reimbursementId', as: 'events', onDelete: 'CASCADE' })
ReimbursementEvent.belongsTo(Reimbursement, { foreignKey: 'reimbursementId' })

export {
  Firm,
  Package,
  User,
  StaffPermission,
  Customer,
  CustomerType,
  CustomerWorkBasis,
  CustomerAgreementItem,
  CustomerDocument,
  Payment,
  Expense,
  OfficeExpense,
  Visit,
  VisitPhoto,
  Lead,
  GalleryItem,
  SavedPrompt,
  WebsiteContent,
  Artist,
  ArtistRating,
  ArtistArea,
  MaterialVendor,
  VendorMaterial,
  VendorRating,
  VendorCategory,
  MaterialCatalogItem,
  StaffProfile,
  SalaryStructure,
  SalarySlip,
  StaffNote,
  DropdownOption,
  Reimbursement,
  ReimbursementEvent,
}
