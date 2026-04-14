export declare enum UserRole {
    STUDENT = "student",
    TEACHER = "teacher",
    ADMIN = "admin"
}
export declare class CreateUserDto {
    name: string;
    email: string;
    age: number;
    role?: UserRole;
}
