export class AppError extends error {
    status: number;
    constructor(message: string,status=400)
}