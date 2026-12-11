const { z } = require('zod');

const signinSchema = z.object({
    email: z.email(),
    password: z.string().min(1)
});

module.exports = { signinSchema };