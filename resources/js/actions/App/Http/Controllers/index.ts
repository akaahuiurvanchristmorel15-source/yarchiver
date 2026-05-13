import DashboardController from './DashboardController'
import SearchController from './SearchController'
import UserController from './UserController'
import RoleController from './RoleController'
import DocumentController from './DocumentController'
import BackupController from './BackupController'
import CategoryController from './CategoryController'
import NotificationController from './NotificationController'
import SuperAdminLoginController from './SuperAdminLoginController'
import SuperAdminController from './SuperAdminController'
import HealthCheckController from './HealthCheckController'
import Settings from './Settings'
const Controllers = {
    DashboardController: Object.assign(DashboardController, DashboardController),
SearchController: Object.assign(SearchController, SearchController),
UserController: Object.assign(UserController, UserController),
RoleController: Object.assign(RoleController, RoleController),
DocumentController: Object.assign(DocumentController, DocumentController),
BackupController: Object.assign(BackupController, BackupController),
CategoryController: Object.assign(CategoryController, CategoryController),
NotificationController: Object.assign(NotificationController, NotificationController),
SuperAdminLoginController: Object.assign(SuperAdminLoginController, SuperAdminLoginController),
SuperAdminController: Object.assign(SuperAdminController, SuperAdminController),
HealthCheckController: Object.assign(HealthCheckController, HealthCheckController),
Settings: Object.assign(Settings, Settings),
}

export default Controllers