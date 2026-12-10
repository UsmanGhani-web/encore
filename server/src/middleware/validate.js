export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
      const summaryMsg = details.map((d) => d.message).join(', ')
      return res.status(400).json({
        error: {
          message: summaryMsg ? `Validation failed: ${summaryMsg}` : 'Validation failed',
          details,
        },
      })
    }
    req.body = result.data
    next()
  }
}
