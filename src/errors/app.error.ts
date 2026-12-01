export class AppError extends Error {
    constructor (
        public stutusCode:  number,
        message:string,
        public errors?: {
            field:string,
            message:string
        }[]
    ){
        super(message);
        this.name = "AppError"
    }
}