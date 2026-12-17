
from langchain_core.prompts import PromptTemplate

prompt_template = PromptTemplate(
    template="""
    Answer the question using only the given context.

    Context:
    {context}

    Question:
    {question}

    If the answer is not available in the context,
    say you don't have enough information.
    """,
    input_variables=["context", "question"]
)
