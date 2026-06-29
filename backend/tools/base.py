from abc import ABC, abstractmethod


class BaseTool(ABC):
    """Abstract base class for all GovGuard tools."""

    name: str = ''
    display_name: str = ''

    @abstractmethod
    async def execute(self, params: dict) -> dict:
        """Execute the tool with the given parameters and return a result dict."""
        pass
