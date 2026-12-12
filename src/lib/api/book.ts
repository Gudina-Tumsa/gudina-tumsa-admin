/* eslint-disable  */
// @ts-nocheck

import { BookListResponse } from '@/types/book';

export interface GetBooksRequest {
    search?: string;
    categories?: string[];
    tags?: string[];
    language?: string;
    author?: string;
    isFeatured?: boolean;
    isActive?: boolean;
    uploadedBy?: string;
    page?: number;
    limit?: number;
    sort?: 'recent' | 'popular' | 'downloads' | 'views';
    savedByUser : string;
    contentType : string;
}

interface ApiError {
    message: string;
    statusCode: number;
}


export const deleteBook = async(id : string, token: string)  => {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/api/book/${id}`,
            {
                method : 'DELETE',
                headers : {
                    'Content-Type' : 'application/json',
                    'Authorization': `Bearer ${token}`,
                }
            }
        )

        if (!response.ok){
            const errorData : ApiError = await response.json();
            throw new Error(errorData.message || 'deleting book failed')
        }
    } catch (error) {
        console.error('Get book error:', error);
        throw error;
    }
}

export const getBooks = async (request: GetBooksRequest): Promise<BookListResponse> => {
    try {
        const params = new URLSearchParams();


        if (request.search) params.append('search', request.search);
        if (request.category) params.append('category', request.category);
        if (request.tags) request.tags.forEach(tag => params.append('tags', tag));
        if (request.language) params.append('language', request.language);
        if (request.author) params.append('author', request.author);
        if (typeof request.isFeatured === 'boolean') params.append('isFeatured', String(request.isFeatured));
        if (typeof request.isActive === 'boolean') params.append('isActive', String(request.isActive));
        if (request.uploadedBy) params.append('uploadedBy', request.uploadedBy);
        if (request.page) params.append('page', String(request.page));
        if (request.limit) params.append('limit', String(request.limit));
        if (request.sort) params.append('sort', request.sort);
        if (request.savedByUser) params.append('savedByUser' , request.savedByUser)
        if (request.contentType == undefined) {
            params.append('contentType','Book')
        } else{
            params.append('contentType', request.contentType);
        }

        console.log({ requst : request })

        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/book?${params.toString()}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData: ApiError = await response.json();
            throw new Error(errorData.message || 'Getting books failed');
        }

        const data: BookListResponse = await response.json();
        return data;
    } catch (error) {
        console.error('Get books error:', error);
        throw error;
    }
};


export const updateBook = async (updateBook: z.infer<typeof schema>, token: string)=> {

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/book/${updateBook.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
                title: updateBook.title,
                isbn: updateBook.isbn,
                publicationYear: updateBook.publicationYear,
                language: updateBook.language,
                description: updateBook.description,
                author : updateBook.author,
                pageCount : updateBook.pageCount,
                // The edit form starts with the category *name* from the table row; only send
                // it when the user picked a category (a 24-char ObjectId), otherwise leave it unchanged.
                categories: /^[a-f\d]{24}$/i.test(updateBook.category ?? "") ? updateBook.category : undefined,
                price: updateBook.price,
                payable: updateBook.payable,
                isTodaysSelection: updateBook.isTodaysSelection,

            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update book');
        }

        return await response.json();
    } catch (error) {
        console.error('Error updating book:', error);
        throw error;
    }
}

// GET /api/book/todays-selection requires auth (any logged-in user), and the backend caps
// results at 4 regardless of the limit passed.
export const getTodaysSelection = async (token: string): Promise<BookListResponse> => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/book/todays-selection?limit=4`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            const errorData: ApiError = await response.json();
            throw new Error(errorData.message || "Getting today's selection failed");
        }

        return await response.json();
    } catch (error) {
        console.error("Get today's selection error:", error);
        throw error;
    }
};

// Partial update — the backend only touches fields present in the body, so this doesn't
// disturb the rest of the book. Throws with the backend's message (e.g. "max 4 books") if the
// selection is already full and `selected` is true.
export const setTodaysSelection = async (id: string, selected: boolean, token: string) => {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/book/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ isTodaysSelection: selected }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to update today's selection");
        }

        return await response.json();
    } catch (error) {
        console.error("Set today's selection error:", error);
        throw error;
    }
};


export interface BookOwner {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    username?: string;
}

const ownersRequest = async (id: string, token: string, ownerIds?: string[]): Promise<BookOwner[]> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/book/${id}/owners`, {
        method: ownerIds ? 'PUT' : 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: ownerIds ? JSON.stringify({ ownerIds }) : undefined,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Request for book owners failed');
    }

    return (await response.json()).data.owners;
};

// Admin only. Owners can see the book's sales and read it without buying it.
export const getBookOwners = (id: string, token: string) => ownersRequest(id, token);

// Replaces the whole owner list.
export const setBookOwners = (id: string, ownerIds: string[], token: string) => ownersRequest(id, token, ownerIds);
