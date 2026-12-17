
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma


embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


def vector_store_transcript(chunks):

    vector_store = Chroma.from_texts(
        texts=chunks,
        embedding=embedding_model,
        collection_name="YT_store",
        persist_directory="YT_data"
    )

    return vector_store
