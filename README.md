ACTIVIDAD 1:

1. What happens if you send a POST to /products with price: -5? Why?
    rta.
    The request will be denied, and the server will throw an HTTP 400 Bad Request. 
    This is because -5 does not match the validation rules.

2. What is the role of ParseIntPipe in @Param('id', ParseIntPipe)?
    rta.
    Its function is to intercept the dynamic parameter from the URL and transform it into an integer. 
    By default, the id is always read as a string.

3. What would happen without @IsNotEmpty() on name?
    rta. 
    If @IsNotEmpty() is omitted, the client could send an empty name for the product. 
    The database could have products without a name.

4. Why does the service throw NotFoundException instead of returning null?
    rta.
    If a resource doesn't exist, the standard convention is to return an HTTP 404 Not Found status code. 
    If the service returns 'null', the controller by default will send a success response (200 OK) 
    with an empty body, which is semantically incorrect.
    
5. What is the difference between @Get() and @Get(':id')?
    rta.
        * @Get(): Responds to GET requests on the root route of the controller. It's used to obtain a list or collection of all the elements.

        * @Get(':id'): It is used to obtain a single element with a specific id.

PREGUNTAS ARCHIVO TASKS.md

Q1 — Dead route diagnosis

Look at tasks.controller.ts:27. Right now, findAll() has no route decorator. If you start the server and call GET /tasks, what response do you get — a 404, a 500, or something else? Explain why NestJS behaves that way, and describe exactly what you need to add to fix it.

    rta. You'll get a 404 Not Found. NestJS needs decorators (like @Get()) to know a method is an actual API route. Without it, it's just a normal internal function. To fix it, we just need to add @Get() right above findAll().

Q2 — When transform: true is not enough

main.ts:15 sets transform: true on the global ValidationPipe, which auto-converts types. Yet products.controller.ts:32 still uses ParseIntPipe explicitly on @Param('id'). If transform: true already handles type conversion, why is ParseIntPipe still there? Are they doing the same job, or is there a difference in when or how they convert and reject?

    rta. They overlap, but ParseIntPipe is specific and stricter for URL parameters. It explicitly catches bad URL inputs (like /   products/abc) and throws a 400 Bad Request, keeping bad data from ever reaching the service.

Q3 — Silent strip vs hard rejection

main.ts:13-14 enables both whitelist: true and forbidNonWhitelisted: true. Imagine you remove forbidNonWhitelisted: true and keep only whitelist: true. Now send this request:

curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Maria", "email": "m@m.com", "age": 20, "password": "secret"}'
What is the exact response status and body? What happens to "password" in the service? Why could this behavior be a security problem in a real app?

    rta. You get a 201 Created. The password is silently stripped and ignored.
        Security problem: The client thinks the password was successfully saved, but it wasn't. Silently dropping data hides frontend bugs and doesn't clearly reject malicious data when it should.

Q4 — Mutation side-effect

Read products.service.ts:44-48. The update method calls Object.assign(product, dto), which mutates the object in the array directly. Now read products.service.ts:21-23 — findAll() returns this.products directly.

If a caller modifies the object returned by findAll(), does that change the data stored in the service? Trace through the code and explain why. What would you change to prevent this?

    rta. Yes, it changes the data. JavaScript passes objects by reference. If you return the raw array, the caller gets a direct line to your service's memory. Return a clone of the data instead of the original reference: return this.products.map(p => ({ ...p }));

Q5 — The optional field trap

In update-product.dto.ts:12-14, price has both @IsNumber(), @IsPositive(), and @IsOptional(). Send this PATCH request:

curl -X PATCH http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price": -50}'
Does validation pass or fail? Now send this:

curl -X PATCH http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{}'
Does validation pass or fail? Explain the exact rule @IsOptional() enforces — what does "optional" actually mean to class-validator?

    rta. {"price": -50} fails because it breaks the @IsPositive rule. {} passes.
         @IsOptional() means, if the field isn't sent, ignore the rules and let it pass. But if the user does send it, it must strictly follow all the rules.

Q6 — ID reuse after deletion

Look at how nextId works in tasks.service.ts:18-19 alongside remove at tasks.service.ts:50-53. If you delete task #1, then create a new task, what ID does the new task get? Could findOne(1) ever return the wrong task? Now consider: what if the implementation used this.tasks.length + 1 as the ID instead of nextId — walk through a create/delete/create sequence and show why that would break.

    rta. The new task gets ID 4. findOne(1) throws a 404.
    Length + 1 issue: If you used length + 1, deleting a task shrinks the array. Creating a new one would assign an ID that already exists, creating duplicates and breaking your database logic.

Q7 — Module forgotten

You finish building all five files in the Users module but forget to add UsersModule to the imports array in app.module.ts. What happens when you:

a) Start the server — does it crash or start normally?
b) Send POST /users — what is the response status and why?

Now explain: is this a compile-time error, a startup error, or a runtime error in NestJS terms?

    rta.
    a) The server starts normally without crashing.

    b) Sending POST /users returns a 404 Not Found. This is a runtime/logical error. The code compiles perfectly, but NestJS doesn't know the routes exist because the module wasn't plugged into the main app.

Q8 — Missing 201

The stub in tasks.controller.ts:37-39 will eventually have a @Post() decorator, but there is no @HttpCode(HttpStatus.CREATED). What HTTP status code does a @Post() handler return by default in NestJS? Is the absence of @HttpCode(201) functionally wrong — could a client break because of it? When does it actually matter?

    rta. NestJS @Post() routes return 201 Created by default. Omitting @HttpCode(201) isn't functionally wrong and won't break anything. You only need to use @HttpCode() if you want to force a different status, like 200 OK.

Q9 — Service throws, not returns null

In products.service.ts:25-30, findOne throws NotFoundException instead of returning null. Rewrite the method signature and the controller's findOne method as they would look if the service returned null instead. Then explain: which version is better for a growing codebase where findOne is called from multiple places (e.g., inside update and remove as well), and why?

    rta.
        Service: findOne(id: number) { return this.products.find(p => p.id === id) || null; }

        Controller: findOne(...) { const p = this.service.findOne(id); if (!p) throw new NotFoundException(); return p; }

        Returning null from the service. The service handles business logic; it shouldn't care about HTTP errors. If another internal service needs to check if a user exists, handling a simple null is much cleaner than catching an HTTP exception.