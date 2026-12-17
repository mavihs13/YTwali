
def data_retriever(vector_store):
    retreiver = vector_store.as_retriever(
        search_type="mmr",
        search_kwargs={
            "k": 1,
            "fetch_k":10,
            "lambda_mult": 0.5
            }

    )

    return retreiver