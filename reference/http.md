# HTTP Status Codes Reference
HTTP Status Codes are used by the server.js file to tell cients what error was experienced (if applicable)

## 1xx - Informational Responses
| Code | Name | Description |
|------|------|-------------|
| 100 | Continue | The server has received the request headers and the client should proceed to send the request body |
| 101 | Switching Protocols | The server is switching protocols as requested by the client |
| 102 | Processing | The server is processing the request but no response is available yet |
| 103 | Early Hints | Used to return some response headers before final HTTP message |

## 2xx - Successful Responses
| Code | Name | Description |
|------|------|-------------|
| 200 | OK | The request has succeeded |
| 201 | Created | The request has succeeded and a new resource has been created |
| 202 | Accepted | The request has been accepted for processing, but processing has not been completed |
| 203 | Non-Authoritative Information | The returned metadata is different from what was originally available |
| 204 | No Content | The server successfully processed the request and is not returning any content |
| 205 | Reset Content | The server successfully processed the request, asks that the client reset the document view |
| 206 | Partial Content | The server is delivering only part of the resource due to a range header |
| 207 | Multi-Status | The response body contains XML describing the status of multiple independent operations |
| 208 | Already Reported | The members of a DAV binding have already been enumerated in a previous reply |

## 3xx - Redirection Messages
| Code | Name | Description |
|------|------|-------------|
| 300 | Multiple Choices | The request has more than one possible response |
| 301 | Moved Permanently | The URL of the requested resource has been changed permanently |
| 302 | Found | The URI of requested resource has been changed temporarily |
| 303 | See Other | The server sent this response to direct the client to get the requested resource at another URI |
| 304 | Not Modified | The client has made a conditional request and access is allowed, but the document has not been modified |
| 305 | Use Proxy | The requested resource must be accessed through the proxy given by the Location field |
| 306 | Unused | This response code is no longer used |
| 307 | Temporary Redirect | The server sends this response to direct the client to get the requested resource at another URI |
| 308 | Permanent Redirect | This means that the resource is now permanently located at another URI |

## 4xx - Client Error Responses
| Code | Name | Description |
|------|------|-------------|
| 400 | Bad Request | The server cannot or will not process the request due to an apparent client error |
| 401 | Unauthorized | Authentication is required and has failed or has not been provided |
| 402 | Payment Required | Reserved for future use |
| 403 | Forbidden | The server understood the request but refuses to authorize it |
| 404 | Not Found | The requested resource could not be found but may be available in the future |
| 405 | Method Not Allowed | The request method is not supported by the target resource |
| 406 | Not Acceptable | The target resource does not have a current representation that would be acceptable |
| 407 | Proxy Authentication Required | Authentication is required by a proxy |
| 408 | Request Timeout | The server timed out waiting for the request |
| 409 | Conflict | The request could not be completed due to a conflict with the current state of the resource |
| 410 | Gone | The requested resource is no longer available at the server |
| 411 | Length Required | The server refuses to accept the request without a defined Content-Length |
| 412 | Precondition Failed | One or more conditions given in the request header fields evaluated to false |
| 413 | Payload Too Large | The server is refusing to process a request because the request payload is too large |
| 414 | URI Too Long | The server is refusing to service the request because the request-target is too long |
| 415 | Unsupported Media Type | The origin server is refusing to service the request because the payload is in an unsupported format |
| 416 | Range Not Satisfiable | The range specified by the Range header field cannot be fulfilled |
| 417 | Expectation Failed | The expectation given in the Expect header field could not be met |
| 418 | I'm a teapot | The server refuses the attempt to brew coffee with a teapot |
| 421 | Misdirected Request | The request was directed at a server that is not able to produce a response |
| 422 | Unprocessable Entity | The server understands the content type and syntax of the request entity |
| 423 | Locked | The source or destination resource of a method is locked |
| 424 | Failed Dependency | The method could not be performed on the resource because the requested action depended on another action |
| 425 | Too Early | The server is unwilling to risk processing a request that might be replayed |
| 426 | Upgrade Required | The server refuses to perform the request using the current protocol |
| 428 | Precondition Required | The origin server requires the request to be conditional |
| 429 | Too Many Requests | The user has sent too many requests in a given amount of time |
| 431 | Request Header Fields Too Large | The server is unwilling to process the request because its header fields are too large |
| 451 | Unavailable For Legal Reasons | The server is denying access to the resource as a consequence of a legal demand |

## 5xx - Server Error Responses
| Code | Name | Description |
|------|------|-------------|
| 500 | Internal Server Error | The server encountered an unexpected condition that prevented it from fulfilling the request |
| 501 | Not Implemented | The server does not support the functionality required to fulfill the request |
| 502 | Bad Gateway | The server, while acting as a gateway or proxy, received an invalid response from the upstream server |
| 503 | Service Unavailable | The server is currently unable to handle the request due to temporary overload |
| 504 | Gateway Timeout | The server, while acting as a gateway or proxy, did not receive a timely response |
| 505 | HTTP Version Not Supported | The server does not support the HTTP protocol version used in the request |
| 506 | Variant Also Negotiates | The server has an internal configuration error |
| 507 | Insufficient Storage | The server is unable to store the representation needed to complete the request |
| 508 | Loop Detected | The server detected an infinite loop while processing the request |
| 510 | Not Extended | Further extensions to the request are required for the server to fulfill it |
| 511 | Network Authentication Required | The client needs to authenticate to gain network access |

## Common HTTP Methods
| Method | Description | Idempotent | Safe |
|--------|-------------|------------|------|
| GET | Retrieve a resource | Yes | Yes |
| POST | Create a new resource | No | No |
| PUT | Update/replace a resource | Yes | No |
| PATCH | Partially update a resource | No | No |
| DELETE | Delete a resource | Yes | No |
| HEAD | Get headers only | Yes | Yes |
| OPTIONS | Get allowed methods | Yes | Yes |
| TRACE | Echo the request | Yes | Yes |

## Common Headers
| Header | Description | Example |
|--------|-------------|---------|
| Content-Type | Type of data being sent | `application/json` |
| Authorization | Authentication credentials | `Bearer token123` |
| Accept | What the client can accept | `application/json` |
| User-Agent | Client identification | `Mozilla/5.0...` |
| Cache-Control | Caching directives | `no-cache` |
| Content-Length | Size of the request body | `1024` |
| Location | Redirect location | `/new-page` |
| Set-Cookie | Set a cookie | `sessionId=abc123` |
